import { Router } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, themesTable } from "@workspace/db";
import {
  CreateThemeBody,
  UpdateThemeBody,
  UpdateThemeParams,
  GetThemeParams,
  DeleteThemeParams,
  ListThemesResponse,
  GetThemeResponse,
  CreateThemeResponse,
  UpdateThemeResponse,
} from "@workspace/api-zod";
import { requireAuth, getUserId } from "../lib/auth";

const router = Router();

router.get("/themes", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const rows = await db.select().from(themesTable)
    .where(eq(themesTable.userId, userId))
    .orderBy(desc(themesTable.priorityScore));
  res.json(ListThemesResponse.parse(rows));
});

router.post("/themes", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const parsed = CreateThemeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db.insert(themesTable).values({ ...parsed.data, userId }).returning();
  res.status(201).json(CreateThemeResponse.parse(row));
});

router.get("/themes/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = GetThemeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db.select().from(themesTable)
    .where(and(eq(themesTable.id, params.data.id), eq(themesTable.userId, userId)));
  if (!row) { res.status(404).json({ error: "Theme not found" }); return; }
  res.json(GetThemeResponse.parse(row));
});

router.patch("/themes/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = UpdateThemeParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateThemeBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [row] = await db.update(themesTable).set(parsed.data)
    .where(and(eq(themesTable.id, params.data.id), eq(themesTable.userId, userId))).returning();
  if (!row) { res.status(404).json({ error: "Theme not found" }); return; }
  res.json(UpdateThemeResponse.parse(row));
});

router.delete("/themes/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const params = DeleteThemeParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [row] = await db.delete(themesTable)
    .where(and(eq(themesTable.id, params.data.id), eq(themesTable.userId, userId))).returning();
  if (!row) { res.status(404).json({ error: "Theme not found" }); return; }
  res.sendStatus(204);
});

export default router;
