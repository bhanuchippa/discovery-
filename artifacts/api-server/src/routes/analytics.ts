import { Router } from "express";
import { eq, count, avg, desc, sql } from "drizzle-orm";
import { db, researchTable, insightsTable, painPointsTable, themesTable, segmentsTable } from "@workspace/db";
import { requireAuth, getUserId } from "../lib/auth";

const router = Router();

router.get("/analytics/dashboard", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);

  const [
    researchRows,
    insightRows,
    painPointRows,
    segmentRows,
  ] = await Promise.all([
    db.select().from(researchTable).where(eq(researchTable.userId, userId)),
    db.select().from(insightsTable).where(eq(insightsTable.userId, userId)),
    db.select().from(painPointsTable).where(eq(painPointsTable.userId, userId)),
    db.select().from(segmentsTable).where(eq(segmentsTable.userId, userId)),
  ]);

  const highPriorityOpportunities = insightRows.filter(
    (i) => i.priority === "critical" || i.priority === "high"
  ).length;

  const sentimentMap: Record<string, number> = { positive: 1, neutral: 0, negative: -1, mixed: -0.5 };
  const sentimentScores = researchRows
    .filter((r) => r.sentiment)
    .map((r) => sentimentMap[r.sentiment!] ?? 0);
  const avgSentimentScore = sentimentScores.length
    ? sentimentScores.reduce((a, b) => a + b, 0) / sentimentScores.length
    : 0;

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const twoMonthsAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const weeklyResearch = researchRows.filter((r) => new Date(r.createdAt) > weekAgo).length;
  const thisMonthResearch = researchRows.filter((r) => new Date(r.createdAt) > monthAgo).length;
  const lastMonthResearch = researchRows.filter(
    (r) => new Date(r.createdAt) > twoMonthsAgo && new Date(r.createdAt) <= monthAgo
  ).length;
  const monthlyGrowth = lastMonthResearch === 0
    ? thisMonthResearch * 100
    : ((thisMonthResearch - lastMonthResearch) / lastMonthResearch) * 100;

  res.json({
    totalResearch: researchRows.length,
    totalInsights: insightRows.length,
    totalPainPoints: painPointRows.length,
    highPriorityOpportunities,
    totalSegments: segmentRows.length,
    avgSentimentScore: Math.round(avgSentimentScore * 100) / 100,
    weeklyResearch,
    monthlyGrowth: Math.round(monthlyGrowth * 10) / 10,
  });
});

router.get("/analytics/trends", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const weeks = Math.min(parseInt((req.query.weeks as string) || "12", 10), 52);

  const [allResearch, allInsights, allPainPoints] = await Promise.all([
    db.select().from(researchTable).where(eq(researchTable.userId, userId)),
    db.select().from(insightsTable).where(eq(insightsTable.userId, userId)),
    db.select().from(painPointsTable).where(eq(painPointsTable.userId, userId)),
  ]);

  const trend = [];
  const now = new Date();
  for (let i = weeks - 1; i >= 0; i--) {
    const weekStart = new Date(now.getTime() - (i + 1) * 7 * 24 * 60 * 60 * 1000);
    const weekEnd = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
    const label = weekStart.toISOString().slice(0, 10);

    trend.push({
      week: label,
      uploads: allResearch.filter((r) => new Date(r.createdAt) >= weekStart && new Date(r.createdAt) < weekEnd).length,
      insights: allInsights.filter((i) => new Date(i.createdAt) >= weekStart && new Date(i.createdAt) < weekEnd).length,
      painPoints: allPainPoints.filter((p) => new Date(p.createdAt) >= weekStart && new Date(p.createdAt) < weekEnd).length,
    });
  }

  res.json(trend);
});

router.get("/analytics/sentiment", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const rows = await db.select().from(researchTable).where(eq(researchTable.userId, userId));

  const breakdown = { positive: 0, negative: 0, neutral: 0, mixed: 0 };
  for (const r of rows) {
    if (r.sentiment && r.sentiment in breakdown) {
      breakdown[r.sentiment as keyof typeof breakdown]++;
    } else {
      breakdown.neutral++;
    }
  }
  res.json(breakdown);
});

router.get("/analytics/top-themes", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const limit = Math.min(parseInt((req.query.limit as string) || "10", 10), 50);
  const rows = await db.select().from(themesTable)
    .where(eq(themesTable.userId, userId))
    .orderBy(desc(themesTable.frequency))
    .limit(limit);

  res.json(rows.map((r) => ({
    id: r.id,
    name: r.name,
    frequency: r.frequency,
    priorityScore: r.priorityScore,
    color: r.color,
  })));
});

router.get("/analytics/segments-breakdown", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const rows = await db.select().from(segmentsTable)
    .where(eq(segmentsTable.userId, userId))
    .orderBy(desc(segmentsTable.insightCount));

  res.json(rows.map((r) => ({
    id: r.id,
    name: r.name,
    type: r.type,
    insightCount: r.insightCount,
    painPointCount: r.painPointCount,
    sentiment: r.sentiment,
  })));
});

router.get("/analytics/monthly-uploads", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const months = Math.min(parseInt((req.query.months as string) || "6", 10), 24);
  const rows = await db.select().from(researchTable).where(eq(researchTable.userId, userId));

  const result = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const next = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const label = d.toLocaleString("default", { month: "short", year: "2-digit" });
    result.push({
      month: label,
      count: rows.filter((r) => new Date(r.createdAt) >= d && new Date(r.createdAt) < next).length,
    });
  }
  res.json(result);
});

export default router;
