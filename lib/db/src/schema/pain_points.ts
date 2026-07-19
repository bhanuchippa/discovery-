import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const painPointsTable = pgTable("pain_points", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  themeId: integer("theme_id"),
  segmentId: integer("segment_id"),
  title: text("title").notNull(),
  description: text("description"),
  priority: text("priority").notNull().default("medium"), // critical | high | medium | low
  frequency: integer("frequency").notNull().default(1),
  opportunityScore: real("opportunity_score"),
  affectedUsers: integer("affected_users").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPainPointSchema = createInsertSchema(painPointsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPainPoint = z.infer<typeof insertPainPointSchema>;
export type PainPoint = typeof painPointsTable.$inferSelect;
