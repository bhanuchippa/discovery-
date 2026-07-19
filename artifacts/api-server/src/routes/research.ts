import { Router } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, researchTable } from "@workspace/db";
import {
  CreateResearchBody,
  UpdateResearchBody,
  UpdateResearchParams,
  GetResearchParams,
  DeleteResearchParams,
  AnalyzeResearchParams,
  ListResearchResponse,
  GetResearchResponse,
  CreateResearchResponse,
  UpdateResearchResponse,
  AnalyzeResearchResponse,
} from "@workspace/api-zod";
import { requireAuth, getUserId } from "../lib/auth";

const router = Router();

router.get("/research", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const { type, status, limit = "50", offset = "0" } = req.query as Record<string, string>;

  let query = db.select().from(researchTable)
    .$dynamic();

  const conditions = [eq(researchTable.userId, userId)];
  if (type) conditions.push(eq(researchTable.type, type));
  if (status) conditions.push(eq(researchTable.status, status));

  const rows = await db.select().from(researchTable)
    .where(and(...conditions))
    .orderBy(desc(researchTable.createdAt))
    .limit(Math.min(parseInt(limit, 10) || 50, 100))
    .offset(parseInt(offset, 10) || 0);

  res.json(ListResearchResponse.parse(rows));
});

router.post("/research", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const parsed = CreateResearchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [row] = await db.insert(researchTable)
    .values({ ...parsed.data, userId })
    .returning();

  res.status(201).json(CreateResearchResponse.parse(row));
});

router.get("/research/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = GetResearchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db.select().from(researchTable)
    .where(and(eq(researchTable.id, params.data.id), eq(researchTable.userId, userId)));

  if (!row) {
    res.status(404).json({ error: "Research not found" });
    return;
  }

  res.json(GetResearchResponse.parse(row));
});

router.patch("/research/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = UpdateResearchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateResearchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [row] = await db.update(researchTable)
    .set(parsed.data)
    .where(and(eq(researchTable.id, params.data.id), eq(researchTable.userId, userId)))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Research not found" });
    return;
  }

  res.json(UpdateResearchResponse.parse(row));
});

router.delete("/research/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = DeleteResearchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db.delete(researchTable)
    .where(and(eq(researchTable.id, params.data.id), eq(researchTable.userId, userId)))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Research not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/research/:id/analyze", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = AnalyzeResearchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db.select().from(researchTable)
    .where(and(eq(researchTable.id, params.data.id), eq(researchTable.userId, userId)));

  if (!existing) {
    res.status(404).json({ error: "Research not found" });
    return;
  }

  // Mark as processing; real AI analysis runs asynchronously
  const [updated] = await db.update(researchTable)
    .set({ status: "processing" })
    .where(eq(researchTable.id, params.data.id))
    .returning();

  // Kick off background analysis (fire and forget)
  analyzeInBackground(updated.id, userId, updated.textContent ?? "").catch(() => {});

  res.json(AnalyzeResearchResponse.parse(updated));
});

async function analyzeInBackground(id: number, userId: string, content: string): Promise<void> {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || !content.trim()) {
      await db.update(researchTable)
        .set({ status: "completed", sentiment: "neutral", opportunityScore: 5, description: "No content provided for analysis." })
        .where(eq(researchTable.id, id));
      return;
    }

    const { db: database, insightsTable, painPointsTable } = await import("@workspace/db");

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 2000,
        messages: [
          {
            role: "system",
            content: `Analyze customer research and return JSON with: summary (2-3 sentence executive summary of key findings), sentiment (positive/negative/neutral/mixed), opportunityScore (1-10), wordCount (integer), insights (array of {title, type, priority, quote, frequency} where type is pain_point|feature_request|goal|complaint|positive_feedback|negative_feedback|recurring_topic|user_need, priority is critical|high|medium|low), painPoints (array of {title, priority, frequency, affectedUsers}). Return ONLY valid JSON, no markdown.`,
          },
          { role: "user", content: content.slice(0, 4000) },
        ],
      }),
    });

    if (!response.ok) throw new Error("OpenAI error");
    const json = (await response.json()) as any;
    const analysis = JSON.parse(json.choices[0].message.content);

    await database.update(researchTable)
      .set({
        status: "completed",
        description: analysis.summary ?? null,
        sentiment: analysis.sentiment ?? "neutral",
        opportunityScore: analysis.opportunityScore ?? 5,
        wordCount: analysis.wordCount ?? content.split(/\s+/).length,
      })
      .where(eq(researchTable.id, id));

    if (Array.isArray(analysis.insights)) {
      for (const ins of analysis.insights.slice(0, 10)) {
        await database.insert(insightsTable).values({
          userId,
          researchId: id,
          title: ins.title ?? "Insight",
          type: ins.type ?? "user_need",
          priority: ins.priority ?? "medium",
          quote: ins.quote,
          frequency: ins.frequency ?? 1,
        });
      }
    }

    if (Array.isArray(analysis.painPoints)) {
      for (const pp of analysis.painPoints.slice(0, 5)) {
        await database.insert(painPointsTable).values({
          userId,
          title: pp.title ?? "Pain point",
          priority: pp.priority ?? "medium",
          frequency: pp.frequency ?? 1,
          affectedUsers: pp.affectedUsers ?? 0,
        });
      }
    }
  } catch {
    await db.update(researchTable)
      .set({ status: "failed" })
      .where(eq(researchTable.id, id));
  }
}

export default router;
