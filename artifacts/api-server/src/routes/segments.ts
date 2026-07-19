import { Router } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, segmentsTable } from "@workspace/db";
import {
  CreateSegmentBody,
  UpdateSegmentBody,
  UpdateSegmentParams,
  GetSegmentParams,
  DeleteSegmentParams,
  ListSegmentsResponse,
  GetSegmentResponse,
  CreateSegmentResponse,
  UpdateSegmentResponse,
} from "@workspace/api-zod";
import { requireAuth, getUserId } from "../lib/auth";

const router = Router();

router.get("/segments", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const rows = await db.select().from(segmentsTable)
    .where(eq(segmentsTable.userId, userId))
    .orderBy(desc(segmentsTable.createdAt));
  res.json(ListSegmentsResponse.parse(rows));
});

router.post("/segments", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const parsed = CreateSegmentBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.insert(segmentsTable).values({ ...parsed.data, userId }).returning();
  res.status(201).json(CreateSegmentResponse.parse(row));
});

router.get("/segments/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = GetSegmentParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.select().from(segmentsTable)
    .where(and(eq(segmentsTable.id, params.data.id), eq(segmentsTable.userId, userId)));
  if (!row) { res.status(404).json({ error: "Segment not found" }); return; }
  res.json(GetSegmentResponse.parse(row));
});

router.patch("/segments/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = UpdateSegmentParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateSegmentBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.update(segmentsTable).set(parsed.data)
    .where(and(eq(segmentsTable.id, params.data.id), eq(segmentsTable.userId, userId))).returning();
  if (!row) { res.status(404).json({ error: "Segment not found" }); return; }
  res.json(UpdateSegmentResponse.parse(row));
});

router.delete("/segments/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = DeleteSegmentParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.delete(segmentsTable)
    .where(and(eq(segmentsTable.id, params.data.id), eq(segmentsTable.userId, userId))).returning();
  if (!row) { res.status(404).json({ error: "Segment not found" }); return; }
  res.sendStatus(204);
});

export default router;
