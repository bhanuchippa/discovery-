import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const researchTable = pgTable("research", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull().default("other"), // interview | survey | support_ticket | feedback | transcript | other
  status: text("status").notNull().default("pending"), // pending | processing | completed | failed
  sourceUrl: text("source_url"),
  fileName: text("file_name"),
  fileSize: integer("file_size"),
  textContent: text("text_content"),
  language: text("language"),
  wordCount: integer("word_count"),
  sentiment: text("sentiment"), // positive | negative | neutral | mixed
  opportunityScore: real("opportunity_score"),
  insightCount: integer("insight_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertResearchSchema = createInsertSchema(researchTable).omit({ id: true, createdAt: true, updatedAt: true, insightCount: true });
export type InsertResearch = z.infer<typeof insertResearchSchema>;
export type Research = typeof researchTable.$inferSelect;
