import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { chatAgentsTable, chatSessionsTable, chatMessagesTable } from "@workspace/db";
import { eq, desc, asc, ne } from "drizzle-orm";
import { getIO } from "../socket";

const router = Router();

function toAgentResponse(a: typeof chatAgentsTable.$inferSelect) {
  return {
    id: a.id,
    fullName: a.fullName,
    username: a.username,
    isActive: a.isActive,
    createdAt: a.createdAt.toISOString(),
  };
}

function toSessionResponse(s: typeof chatSessionsTable.$inferSelect) {
  return {
    id: s.id,
    guestName: s.guestName,
    status: s.status,
    assignedAgentId: s.assignedAgentId,
    assignedAgentName: s.assignedAgentName,
    createdAt: s.createdAt.toISOString(),
    closedAt: s.closedAt ? s.closedAt.toISOString() : null,
  };
}

function requireChatAgent(req: any, res: any, next: any) {
  const chatAgentId = req.session?.chatAgentId;
  if (!chatAgentId) return res.status(401).json({ error: "Not authenticated as chat agent" });
  next();
}

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body as { username?: string; password?: string };
    if (!username || !password) return res.status(400).json({ error: "Username and password required" });

    const [agent] = await db.select().from(chatAgentsTable).where(eq(chatAgentsTable.username, username));
    if (!agent) return res.status(401).json({ error: "Invalid credentials" });
    if (!agent.isActive) return res.status(401).json({ error: "Account is inactive" });

    const valid = await bcrypt.compare(password, agent.password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    (req.session as any).chatAgentId = agent.id;
    (req.session as any).chatAgentName = agent.fullName;

    res.json(toAgentResponse(agent));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

router.get("/me", requireChatAgent, async (req, res) => {
  try {
    const chatAgentId = (req.session as any).chatAgentId;
    const [agent] = await db.select().from(chatAgentsTable).where(eq(chatAgentsTable.id, chatAgentId));
    if (!agent || !agent.isActive) return res.status(401).json({ error: "Not authenticated" });
    res.json(toAgentResponse(agent));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sessions", requireChatAgent, async (req, res) => {
  try {
    const sessions = await db
      .select()
      .from(chatSessionsTable)
      .where(ne(chatSessionsTable.status, "closed"))
      .orderBy(desc(chatSessionsTable.createdAt));
    res.json(sessions.map(toSessionResponse));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sessions/all", requireChatAgent, async (req, res) => {
  try {
    const sessions = await db
      .select()
      .from(chatSessionsTable)
      .orderBy(desc(chatSessionsTable.createdAt))
      .limit(100);
    res.json(sessions.map(toSessionResponse));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/sessions/:sessionId/claim", requireChatAgent, async (req, res) => {
  try {
    const agentId = (req.session as any).chatAgentId;
    const agentName = (req.session as any).chatAgentName;
    const { sessionId } = req.params;

    const [existing] = await db.select().from(chatSessionsTable).where(eq(chatSessionsTable.id, sessionId));
    if (!existing) return res.status(404).json({ error: "Session not found" });
    if (existing.status === "closed") return res.status(400).json({ error: "Session is already closed" });

    const [updated] = await db
      .update(chatSessionsTable)
      .set({ status: "active", assignedAgentId: agentId, assignedAgentName: agentName })
      .where(eq(chatSessionsTable.id, sessionId))
      .returning();

    const [systemMsg] = await db
      .insert(chatMessagesTable)
      .values({ sessionId, senderType: "system", senderName: "System", content: `${agentName} has joined the chat. How can we help you today?` })
      .returning();

    const msgPayload = {
      id: systemMsg.id,
      sessionId,
      senderType: systemMsg.senderType,
      senderName: systemMsg.senderName,
      content: systemMsg.content,
      createdAt: systemMsg.createdAt.toISOString(),
    };

    const sessionPayload = toSessionResponse(updated);

    try {
      const io = getIO();
      io.to(`session:${sessionId}`).emit("chat:new_message", msgPayload);
      io.to(`session:${sessionId}`).emit("chat:session_updated", sessionPayload);
      io.to("admin-room").to("agent-room").emit("chat:session_updated", sessionPayload);
      io.to("admin-room").to("agent-room").emit("chat:new_message", msgPayload);
    } catch (_) {}

    res.json(sessionPayload);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sessions/:sessionId/messages", requireChatAgent, async (req, res) => {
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

router.post("/sessions/:sessionId/close", requireChatAgent, async (req, res) => {
  try {
    const agentName = (req.session as any).chatAgentName;
    const { sessionId } = req.params;

    const [updated] = await db
      .update(chatSessionsTable)
      .set({ status: "closed", closedAt: new Date() })
      .where(eq(chatSessionsTable.id, sessionId))
      .returning();

    if (!updated) return res.status(404).json({ error: "Session not found" });

    await db.insert(chatMessagesTable).values({
      sessionId,
      senderType: "system",
      senderName: "System",
      content: "This chat session has been closed. Thank you for contacting us!",
    });

    const payload = toSessionResponse(updated);
    try {
      const io = getIO();
      io.to(`session:${sessionId}`).emit("chat:session_closed", payload);
      io.to("admin-room").to("agent-room").emit("chat:session_updated", payload);
    } catch (_) {}

    res.json(payload);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export { router as chatAgentRouter };
