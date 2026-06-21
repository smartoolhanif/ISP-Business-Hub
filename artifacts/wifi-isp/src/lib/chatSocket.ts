import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getChatSocket(): Socket {
  if (!socket) {
    socket = io({
      path: "/api/socket.io/",
      transports: ["polling", "websocket"],
      autoConnect: true,
    });
  }
  return socket;
}

export function disconnectChatSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export type ChatMessage = {
  id: number;
  sessionId: string;
  senderType: "guest" | "agent" | "system";
  senderName: string;
  content: string;
  createdAt: string;
};

export type ChatSession = {
  id: string;
  guestName: string;
  status: "waiting" | "active" | "closed";
  assignedAgentId: number | null;
  assignedAgentName: string | null;
  createdAt: string;
  closedAt: string | null;
};
