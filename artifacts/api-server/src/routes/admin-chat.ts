import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { chatAgentsTable, chatSessionsTable, chatMessagesTable } from "@workspace/db";
import { eq, desc, asc } from "drizzle-orm";
import { requireAuth } from "./middleware";

const router = Router();
router.use(requireAuth);

function toAgentResponse(a: typeof chatAgentsTable.$inferSelect) {
  return {
    id: a.id,
    fullName: a.fullName,
    username: a.username,
    isActive: a.isActive,
    createdAt: a.createdAt.toISOString(),
  };
}

router.get("/agents", async (req, res) => {
  try {
    const agents = await db.select().from(chatAgentsTable).orderBy(desc(chatAgentsTable.createdAt));
    res.json(agents.map(toAgentResponse));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/agents", async (req, res) => {
  try {
    const { fullName, username, password } = req.body as { fullName?: string; username?: string; password?: string };
    if (!fullName || !username || !password) return res.status(400).json({ error: "Missing required fields" });

    const existing = await db.select().from(chatAgentsTable).where(eq(chatAgentsTable.username, username));
    if (existing.length > 0) return res.status(400).json({ error: "Username already taken" });

    const hashed = await bcrypt.hash(password, 12);
    const [agent] = await db.insert(chatAgentsTable).values({ fullName, username, password: hashed, isActive: true }).returning();
    res.status(201).json(toAgentResponse(agent));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/agents/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { fullName, username, password, isActive } = req.body;
    const updates: Partial<typeof chatAgentsTable.$inferInsert> = {};
    if (fullName !== undefined) updates.fullName = fullName;
    if (username !== undefined) {
      const existing = await db.select().from(chatAgentsTable).where(eq(chatAgentsTable.username, username));
      if (existing.length > 0 && existing[0].id !== id) return res.status(400).json({ error: "Username taken" });
      updates.username = username;
    }
    if (password) updates.password = await bcrypt.hash(password, 12);
    if (isActive !== undefined) updates.isActive = isActive;

    const [agent] = await db.update(chatAgentsTable).set(updates).where(eq(chatAgentsTable.id, id)).returning();
    if (!agent) return res.status(404).json({ error: "Agent not found" });
    res.json(toAgentResponse(agent));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/agents/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [agent] = await db.delete(chatAgentsTable).where(eq(chatAgentsTable.id, id)).returning();
    if (!agent) return res.status(404).json({ error: "Agent not found" });
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sessions", async (req, res) => {
  try {
    const sessions = await db
      .select()
      .from(chatSessionsTable)
      .orderBy(desc(chatSessionsTable.createdAt))
      .limit(100);
    res.json(sessions.map((s) => ({
      id: s.id,
      guestName: s.guestName,
      status: s.status,
      assignedAgentId: s.assignedAgentId,
      assignedAgentName: s.assignedAgentName,
      createdAt: s.createdAt.toISOString(),
      closedAt: s.closedAt ? s.closedAt.toISOString() : null,
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sessions/:sessionId/messages", async (req, res) => {
  try {
    const messages = await db
      .select()
      .from(chatMessagesTable)
      .where(eq(chatMessagesTable.sessionId, req.params.sessionId))
      .orderBy(asc(chatMessagesTable.createdAt));
    res.json(messages.map((m) => ({
      id: m.id,
      sessionId: m.sessionId,
      senderType: m.senderType,
      senderName: m.senderName,
      content: m.content,
      createdAt: m.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export { router as adminChatRouter };
