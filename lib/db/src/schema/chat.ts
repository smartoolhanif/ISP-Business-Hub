import { pgTable, serial, text, boolean, timestamp, integer, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const chatSessionStatusEnum = pgEnum("chat_session_status", ["waiting", "active", "closed"]);
export const chatSenderTypeEnum = pgEnum("chat_sender_type", ["guest", "agent", "system"]);

export const chatAgentsTable = pgTable("chat_agents", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const chatSessionsTable = pgTable("chat_sessions", {
  id: text("id").primaryKey(),
  guestName: text("guest_name").notNull(),
  status: chatSessionStatusEnum("status").notNull().default("waiting"),
  assignedAgentId: integer("assigned_agent_id").references(() => chatAgentsTable.id, { onDelete: "set null" }),
  assignedAgentName: text("assigned_agent_name"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  closedAt: timestamp("closed_at"),
});

export const chatMessagesTable = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull().references(() => chatSessionsTable.id, { onDelete: "cascade" }),
  senderType: chatSenderTypeEnum("sender_type").notNull(),
  senderName: text("sender_name").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertChatAgentSchema = createInsertSchema(chatAgentsTable).omit({ id: true, createdAt: true });
export type InsertChatAgent = z.infer<typeof insertChatAgentSchema>;
export type ChatAgent = typeof chatAgentsTable.$inferSelect;
export type ChatSession = typeof chatSessionsTable.$inferSelect;
export type ChatMessage = typeof chatMessagesTable.$inferSelect;
