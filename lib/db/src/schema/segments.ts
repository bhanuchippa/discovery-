import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const segmentsTable = pgTable("segments", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull().default("other"), // enterprise | startup | student | developer | admin | manager | customer_support | small_business | other
  description: text("description"),
  size: integer("size").notNull().default(0),
  sentiment: text("sentiment"), // positive | negative | neutral | mixed
  customerValue: text("customer_value"), // high | medium | low
  topRequest: text("top_request"),
  insightCount: integer("insight_count").notNull().default(0),
  painPointCount: integer("pain_point_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSegmentSchema = createInsertSchema(segmentsTable).omit({ id: true, createdAt: true, updatedAt: true, insightCount: true, painPointCount: true });
export type InsertSegment = z.infer<typeof insertSegmentSchema>;
export type Segment = typeof segmentsTable.$inferSelect;
