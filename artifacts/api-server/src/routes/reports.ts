import { Router } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, reportsTable } from "@workspace/db";
import {
  CreateReportBody,
  GetReportParams,
  DeleteReportParams,
  ListReportsResponse,
  GetReportResponse,
  CreateReportResponse,
} from "@workspace/api-zod";
import { requireAuth, getUserId } from "../lib/auth";

const router = Router();

router.get("/reports", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const rows = await db.select().from(reportsTable)
    .where(eq(reportsTable.userId, userId))
    .orderBy(desc(reportsTable.createdAt));
  res.json(ListReportsResponse.parse(rows));
});

router.post("/reports", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const parsed = CreateReportBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [row] = await db.insert(reportsTable)
    .values({ ...parsed.data, userId, status: "generating" })
    .returning();

  // Fire-and-forget report generation
  generateReportInBackground(row.id, userId, row.type).catch(() => {});

  res.status(201).json(CreateReportResponse.parse(row));
});

router.get("/reports/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = GetReportParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.select().from(reportsTable)
    .where(and(eq(reportsTable.id, params.data.id), eq(reportsTable.userId, userId)));
  if (!row) { res.status(404).json({ error: "Report not found" }); return; }
  res.json(GetReportResponse.parse(row));
});

router.delete("/reports/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = DeleteReportParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.delete(reportsTable)
    .where(and(eq(reportsTable.id, params.data.id), eq(reportsTable.userId, userId))).returning();
  if (!row) { res.status(404).json({ error: "Report not found" }); return; }
  res.sendStatus(204);
});

async function generateReportInBackground(id: number, userId: string, type: string): Promise<void> {
  try {
    const { db: database, insightsTable, painPointsTable } = await import("@workspace/db");
    const insights = await database.select().from(insightsTable)
      .where(eq(insightsTable.userId, userId)).limit(20);
    const pps = await database.select().from(painPointsTable)
      .where(eq(painPointsTable.userId, userId)).limit(10);

    const summary = `Executive Summary: Analyzed ${insights.length} insights and ${pps.length} pain points across all research.`;
    const topProblems = pps.slice(0, 5).map((p) => p.title).join("; ");
    const recommendations = insights
      .filter((i) => i.type === "feature_request")
      .slice(0, 3)
      .map((i) => i.title)
      .join("; ");

    await database.update(reportsTable)
      .set({ status: "ready", summary, topProblems, recommendations })
      .where(eq(reportsTable.id, id));
  } catch {
    await db.update(reportsTable).set({ status: "failed" }).where(eq(reportsTable.id, id));
  }
}

export default router;
