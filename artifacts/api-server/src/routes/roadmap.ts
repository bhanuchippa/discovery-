import { Router } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, roadmapTable } from "@workspace/db";
import {
  CreateRoadmapItemBody,
  UpdateRoadmapItemBody,
  UpdateRoadmapItemParams,
  GetRoadmapItemParams,
  DeleteRoadmapItemParams,
  ListRoadmapItemsResponse,
  GetRoadmapItemResponse,
  CreateRoadmapItemResponse,
  UpdateRoadmapItemResponse,
} from "@workspace/api-zod";
import { requireAuth, getUserId } from "../lib/auth";

const router = Router();

router.get("/roadmap", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const { horizon, priority } = req.query as Record<string, string>;

  const conditions = [eq(roadmapTable.userId, userId)];
  if (horizon) conditions.push(eq(roadmapTable.horizon, horizon));
  if (priority) conditions.push(eq(roadmapTable.priority, priority));

  const rows = await db.select().from(roadmapTable)
    .where(and(...conditions))
    .orderBy(desc(roadmapTable.opportunityScore));

  res.json(ListRoadmapItemsResponse.parse(rows));
});

router.post("/roadmap", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const parsed = CreateRoadmapItemBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(roadmapTable).values({ ...parsed.data, userId }).returning();
  res.status(201).json(CreateRoadmapItemResponse.parse(row));
});

router.get("/roadmap/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = GetRoadmapItemParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.select().from(roadmapTable)
    .where(and(eq(roadmapTable.id, params.data.id), eq(roadmapTable.userId, userId)));
  if (!row) { res.status(404).json({ error: "Roadmap item not found" }); return; }
  res.json(GetRoadmapItemResponse.parse(row));
});

router.patch("/roadmap/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = UpdateRoadmapItemParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateRoadmapItemBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.update(roadmapTable).set(parsed.data)
    .where(and(eq(roadmapTable.id, params.data.id), eq(roadmapTable.userId, userId))).returning();
  if (!row) { res.status(404).json({ error: "Roadmap item not found" }); return; }
  res.json(UpdateRoadmapItemResponse.parse(row));
});

router.delete("/roadmap/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = DeleteRoadmapItemParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.delete(roadmapTable)
    .where(and(eq(roadmapTable.id, params.data.id), eq(roadmapTable.userId, userId))).returning();
  if (!row) { res.status(404).json({ error: "Roadmap item not found" }); return; }
  res.sendStatus(204);
});

export default router;
