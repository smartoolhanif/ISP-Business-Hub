import { Router } from "express";
import { db } from "@workspace/db";
import { chatSessionsTable, chatMessagesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { randomUUID } from "crypto";
import { getIO } from "../socket";

const router = Router();

function toMessageResponse(m: typeof chatMessagesTable.$inferSelect) {
  return {
    id: m.id,
    sessionId: m.sessionId,
    senderType: m.senderType,
    senderName: m.senderName,
    content: m.content,
    createdAt: m.createdAt.toISOString(),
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

router.post("/sessions", async (req, res) => {
  try {
    const { guestName } = req.body as { guestName?: string };
    if (!guestName?.trim()) {
      return res.status(400).json({ error: "Guest name is required" });
    }

    const id = randomUUID();
    const [session] = await db
      .insert(chatSessionsTable)
      .values({ id, guestName: guestName.trim(), status: "waiting" })
      .returning();

    const systemMsg = await db
      .insert(chatMessagesTable)
      .values({
        sessionId: id,
        senderType: "system",
        senderName: "System",
        content: `${guestName.trim()} has joined the chat. Please wait for a support agent...`,
      })
      .returning();

    const payload = toSessionResponse(session);

    try {
      const io = getIO();
      io.to("admin-room").to("agent-room").emit("chat:new_session", payload);
    } catch (_) {}

    res.status(201).json(payload);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sessions/:sessionId", async (req, res) => {
  try {
    const [session] = await db
      .select()
      .from(chatSessionsTable)
      .where(eq(chatSessionsTable.id, req.params.sessionId));

    if (!session) return res.status(404).json({ error: "Session not found" });
    res.json(toSessionResponse(session));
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

    res.json(messages.map(toMessageResponse));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export { router as chatPublicRouter };
