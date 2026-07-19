import { Router } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, painPointsTable } from "@workspace/db";
import {
  CreatePainPointBody,
  UpdatePainPointBody,
  UpdatePainPointParams,
  GetPainPointParams,
  DeletePainPointParams,
  ListPainPointsResponse,
  GetPainPointResponse,
  CreatePainPointResponse,
  UpdatePainPointResponse,
} from "@workspace/api-zod";
import { requireAuth, getUserId } from "../lib/auth";

const router = Router();

router.get("/pain-points", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const { themeId, segmentId, priority, limit = "50" } = req.query as Record<string, string>;

  const conditions = [eq(painPointsTable.userId, userId)];
  if (themeId) conditions.push(eq(painPointsTable.themeId, parseInt(themeId, 10)));
  if (segmentId) conditions.push(eq(painPointsTable.segmentId, parseInt(segmentId, 10)));
  if (priority) conditions.push(eq(painPointsTable.priority, priority));

  const rows = await db.select().from(painPointsTable)
    .where(and(...conditions))
    .orderBy(desc(painPointsTable.createdAt))
    .limit(Math.min(parseInt(limit, 10) || 50, 100));

  res.json(ListPainPointsResponse.parse(rows));
});

router.post("/pain-points", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const parsed = CreatePainPointBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [row] = await db.insert(painPointsTable)
    .values({ ...parsed.data, userId })
    .returning();

  res.status(201).json(CreatePainPointResponse.parse(row));
});

router.get("/pain-points/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = GetPainPointParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db.select().from(painPointsTable)
    .where(and(eq(painPointsTable.id, params.data.id), eq(painPointsTable.userId, userId)));

  if (!row) {
    res.status(404).json({ error: "Pain point not found" });
    return;
  }

  res.json(GetPainPointResponse.parse(row));
});

router.patch("/pain-points/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = UpdatePainPointParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdatePainPointBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [row] = await db.update(painPointsTable)
    .set(parsed.data)
    .where(and(eq(painPointsTable.id, params.data.id), eq(painPointsTable.userId, userId)))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Pain point not found" });
    return;
  }

  res.json(UpdatePainPointResponse.parse(row));
});

router.delete("/pain-points/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = DeletePainPointParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db.delete(painPointsTable)
    .where(and(eq(painPointsTable.id, params.data.id), eq(painPointsTable.userId, userId)))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Pain point not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
