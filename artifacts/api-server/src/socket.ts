import { Server } from "socket.io";
import type { Server as HTTPServer } from "http";
import { db } from "@workspace/db";
import { chatMessagesTable, chatSessionsTable, chatAgentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { sessionMiddleware } from "./lib/session";

let io: Server;

export function initSocket(httpServer: HTTPServer) {
  io = new Server(httpServer, {
    path: "/api/socket.io/",
    transports: ["polling", "websocket"],
    cors: { origin: true, credentials: true },
  });

  io.use((socket, next) => {
    sessionMiddleware(socket.request as any, {} as any, next as any);
  });

  io.on("connection", (socket) => {
    const session = (socket.request as any).session;
    const adminId: number | undefined = session?.adminId;
    const chatAgentId: number | undefined = session?.chatAgentId;

    if (adminId) socket.join("admin-room");
    if (chatAgentId) socket.join("agent-room");

    socket.on("chat:join_session", (sessionId: string) => {
      socket.join(`session:${sessionId}`);
    });

    socket.on("chat:send_message", async (data: {
      sessionId: string;
      content: string;
      senderType: "guest" | "agent";
      senderName: string;
    }) => {
      try {
        const { sessionId, content, senderType, senderName } = data;
        if (!sessionId || !content || !senderType || !senderName) return;

        const [session] = await db
          .select()
          .from(chatSessionsTable)
          .where(eq(chatSessionsTable.id, sessionId));

        if (!session || session.status === "closed") return;

        const [msg] = await db
          .insert(chatMessagesTable)
          .values({ sessionId, senderType, senderName, content })
          .returning();

        const payload = {
          id: msg.id,
          sessionId: msg.sessionId,
          senderType: msg.senderType,
          senderName: msg.senderName,
          content: msg.content,
          createdAt: msg.createdAt.toISOString(),
        };

        io.to(`session:${sessionId}`).emit("chat:new_message", payload);
        io.to("admin-room").to("agent-room").emit("chat:new_message", payload);
      } catch (err) {
        console.error("Socket send_message error:", err);
      }
    });

    socket.on("chat:typing", (data: { sessionId: string; senderType: string; isTyping: boolean }) => {
      socket.to(`session:${data.sessionId}`).emit("chat:typing", data);
    });

    socket.on("chat:join_admin", () => {
      if (adminId || chatAgentId) {
        socket.join("admin-room");
        socket.join("agent-room");
      }
    });

    socket.on("disconnect", () => {});
  });

  return io;
}

export function getIO(): Server {
  return io;
}
