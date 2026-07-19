import { Router } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, insightsTable } from "@workspace/db";
import {
  CreateInsightBody,
  UpdateInsightBody,
  UpdateInsightParams,
  GetInsightParams,
  DeleteInsightParams,
  ListInsightsResponse,
  GetInsightResponse,
  CreateInsightResponse,
  UpdateInsightResponse,
} from "@workspace/api-zod";
import { requireAuth, getUserId } from "../lib/auth";

const router = Router();

router.get("/insights", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const { researchId, type, priority, limit = "50", offset = "0" } = req.query as Record<string, string>;

  const conditions = [eq(insightsTable.userId, userId)];
  if (researchId) conditions.push(eq(insightsTable.researchId, parseInt(researchId, 10)));
  if (type) conditions.push(eq(insightsTable.type, type));
  if (priority) conditions.push(eq(insightsTable.priority, priority));

  const rows = await db.select().from(insightsTable)
    .where(and(...conditions))
    .orderBy(desc(insightsTable.createdAt))
    .limit(Math.min(parseInt(limit, 10) || 50, 100))
    .offset(parseInt(offset, 10) || 0);

  res.json(ListInsightsResponse.parse(rows));
});

router.post("/insights", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const parsed = CreateInsightBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [row] = await db.insert(insightsTable)
    .values({ ...parsed.data, userId })
    .returning();

  res.status(201).json(CreateInsightResponse.parse(row));
});

router.get("/insights/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = GetInsightParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db.select().from(insightsTable)
    .where(and(eq(insightsTable.id, params.data.id), eq(insightsTable.userId, userId)));

  if (!row) {
    res.status(404).json({ error: "Insight not found" });
    return;
  }

  res.json(GetInsightResponse.parse(row));
});

router.patch("/insights/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = UpdateInsightParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateInsightBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [row] = await db.update(insightsTable)
    .set(parsed.data)
    .where(and(eq(insightsTable.id, params.data.id), eq(insightsTable.userId, userId)))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Insight not found" });
    return;
  }

  res.json(UpdateInsightResponse.parse(row));
});

router.delete("/insights/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = DeleteInsightParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db.delete(insightsTable)
    .where(and(eq(insightsTable.id, params.data.id), eq(insightsTable.userId, userId)))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Insight not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
