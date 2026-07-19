import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const insightsTable = pgTable("insights", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  researchId: integer("research_id"),
  themeId: integer("theme_id"),
  segmentId: integer("segment_id"),
  title: text("title").notNull(),
  description: text("description"),
  quote: text("quote"),
  type: text("type").notNull().default("user_need"), // pain_point | feature_request | goal | complaint | positive_feedback | negative_feedback | recurring_topic | user_need
  priority: text("priority").notNull().default("medium"), // critical | high | medium | low
  frequency: integer("frequency").notNull().default(1),
  sentiment: text("sentiment"), // positive | negative | neutral | mixed
  opportunityScore: real("opportunity_score"),
  revenueImpact: real("revenue_impact"),
  userValue: real("user_value"),
  businessValue: real("business_value"),
  urgency: real("urgency"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertInsightSchema = createInsertSchema(insightsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertInsight = z.infer<typeof insertInsightSchema>;
export type InsightRow = typeof insightsTable.$inferSelect;
