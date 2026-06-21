import { Router, type IRouter } from "express";
import healthRouter from "./health";
import { publicRouter } from "./public";
import { authRouter } from "./auth";
import { packagesRouter } from "./packages";
import { teamRouter } from "./team";
import { settingsRouter } from "./settings";
import { adminsRouter } from "./admins";
import { statsRouter } from "./stats";
import { chatPublicRouter } from "./chat";
import { chatAgentRouter } from "./chat-agent";
import { adminChatRouter } from "./admin-chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/public", publicRouter);
router.use("/auth", authRouter);
router.use("/packages", packagesRouter);
router.use("/team", teamRouter);
router.use("/settings", settingsRouter);
router.use("/admins", adminsRouter);
router.use("/stats", statsRouter);
router.use("/chat", chatPublicRouter);
router.use("/chat-agent", chatAgentRouter);
router.use("/admin-chat", adminChatRouter);

export default router;
