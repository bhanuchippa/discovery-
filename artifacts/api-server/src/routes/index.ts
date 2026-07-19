import { Router } from "express";
import healthRouter from "./health";
import researchRouter from "./research";
import insightsRouter from "./insights";
import painPointsRouter from "./pain-points";
import themesRouter from "./themes";
import segmentsRouter from "./segments";
import roadmapRouter from "./roadmap";
import reportsRouter from "./reports";
import analyticsRouter from "./analytics";
import searchRouter from "./search";

const router = Router();

router.use(healthRouter);
router.use(researchRouter);
router.use(insightsRouter);
router.use(painPointsRouter);
router.use(themesRouter);
router.use(segmentsRouter);
router.use(roadmapRouter);
router.use(reportsRouter);
router.use(analyticsRouter);
router.use(searchRouter);

export default router;
