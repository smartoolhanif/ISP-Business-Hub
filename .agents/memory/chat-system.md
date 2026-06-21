---
name: WiFi ISP Chat System Architecture
description: Key decisions and gotchas for the Socket.io live chat built into the WiFi ISP project.
---

## Socket.io in esbuild
Add `"socket.io"` to the `external` array in `artifacts/api-server/build.mjs`. Socket.io does not bundle cleanly through esbuild; externalizing it lets Node resolve it from node_modules at runtime.

**Why:** Without externalization, the esbuild bundle either fails or produces broken output for socket.io's complex CJS/ESM hybrid.

**How to apply:** Any time socket.io version is bumped, verify it's still in the external list.

## Shared session middleware
Extract `express-session` setup to `artifacts/api-server/src/lib/session.ts` and import it into both `app.ts` (for Express) and `socket.ts` (for socket.io middleware). This is the only way socket.io handlers can read `socket.request.session`.

**Why:** If each module creates its own session instance, sessions don't share state and socket auth always fails.

## Socket.io path
Server: `path: '/api/socket.io/'`  
Client: `io({ path: '/api/socket.io/', transports: ['polling', 'websocket'] })`

**Why:** All `/api/*` traffic routes to the api-server through the shared Replit proxy. The path must match end-to-end.

## Chat agent vs admin auth
- Admins: `req.session.adminId` (existing)
- Chat agents: `req.session.chatAgentId` + `req.session.chatAgentName` (new)
- Agent login route: `POST /api/chat-agent/login`
- Agent portal: `/chat-agent/login` and `/chat-agent/dashboard`
- Admin creates agents at `/admin/chat-agents`

## Socket rooms
- `admin-room` — admins and agents join this to receive `new_session` and `session_updated` events
- `session:{sessionId}` — guest and assigned agent join this room for messaging
