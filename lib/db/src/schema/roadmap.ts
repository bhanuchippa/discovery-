import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const roadmapTable = pgTable("roadmap", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  themeId: integer("theme_id"),
  segmentId: integer("segment_id"),
  title: text("title").notNull(),
  problem: text("problem"),
  evidence: text("evidence"),
  suggestedSolution: text("suggested_solution"),
  expectedBusinessImpact: text("expected_business_impact"),
  horizon: text("horizon").notNull().default("next"), // now | next | later
  priority: text("priority").notNull().default("medium"), // critical | high | medium | low
  estimatedEffort: text("estimated_effort"), // small | medium | large | xl
  opportunityScore: real("opportunity_score"),
  status: text("status").notNull().default("planned"), // planned | in_progress | completed | cancelled
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertRoadmapSchema = createInsertSchema(roadmapTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRoadmap = z.infer<typeof insertRoadmapSchema>;
export type RoadmapItem = typeof roadmapTable.$inferSelect;
