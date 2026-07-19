import { Router } from "express";
import { eq, like, or } from "drizzle-orm";
import { db, insightsTable, painPointsTable, researchTable, themesTable } from "@workspace/db";
import { AiSearchBody } from "@workspace/api-zod";
import { requireAuth, getUserId } from "../lib/auth";

const router = Router();

router.post("/search", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const parsed = AiSearchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { query } = parsed.data;
  const q = `%${query.toLowerCase()}%`;

  // Fetch matching entities across all tables
  const [researchRows, insightRows, painPointRows, themeRows] = await Promise.all([
    db.select().from(researchTable).where(
      eq(researchTable.userId, userId)
    ).limit(20),
    db.select().from(insightsTable).where(
      eq(insightsTable.userId, userId)
    ).limit(20),
    db.select().from(painPointsTable).where(
      eq(painPointsTable.userId, userId)
    ).limit(20),
    db.select().from(themesTable).where(
      eq(themesTable.userId, userId)
    ).limit(10),
  ]);

  // Filter in JS by query terms (simple keyword match)
  const terms = query.toLowerCase().split(/\s+/);
  function matches(text: string | null | undefined): boolean {
    if (!text) return false;
    const lower = text.toLowerCase();
    return terms.some((t) => lower.includes(t));
  }

  const sources: Array<{ type: string; id: number; title: string; excerpt: string | null }> = [];

  researchRows.filter((r) => matches(r.title) || matches(r.description) || matches(r.textContent)).forEach((r) => {
    sources.push({ type: "research", id: r.id, title: r.title, excerpt: r.description ?? null });
  });

  insightRows.filter((i) => matches(i.title) || matches(i.description) || matches(i.quote)).forEach((i) => {
    sources.push({ type: "insight", id: i.id, title: i.title, excerpt: i.quote ?? i.description ?? null });
  });

  painPointRows.filter((p) => matches(p.title) || matches(p.description)).forEach((p) => {
    sources.push({ type: "pain_point", id: p.id, title: p.title, excerpt: p.description ?? null });
  });

  themeRows.filter((t) => matches(t.name) || matches(t.description)).forEach((t) => {
    sources.push({ type: "theme", id: t.id, title: t.name, excerpt: t.description ?? null });
  });

  // Generate answer
  let answer: string;
  const apiKey = process.env.OPENAI_API_KEY;

  if (apiKey && sources.length > 0) {
    try {
      const context = sources.slice(0, 10).map((s) => `[${s.type}] ${s.title}: ${s.excerpt ?? ""}`).join("\n");
      const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          max_tokens: 500,
          messages: [
            { role: "system", content: "You are a product research assistant. Answer the user's question based on the research data provided. Be concise and actionable." },
            { role: "user", content: `Question: ${query}\n\nResearch data:\n${context}` },
          ],
        }),
      });
      const json = (await aiRes.json()) as any;
      answer = json.choices?.[0]?.message?.content ?? "Based on your research data, here are the most relevant findings.";
    } catch {
      answer = generateFallbackAnswer(query, sources);
    }
  } else {
    answer = generateFallbackAnswer(query, sources);
  }

  res.json({ answer, sources: sources.slice(0, 10) });
});

function generateFallbackAnswer(query: string, sources: Array<{ type: string; title: string }>): string {
  if (sources.length === 0) {
    return `No results found for "${query}". Try uploading more research or using different search terms.`;
  }
  const types = [...new Set(sources.map((s) => s.type))].join(", ");
  return `Found ${sources.length} relevant items across ${types} matching your query. The top results are shown below.`;
}

export default router;
