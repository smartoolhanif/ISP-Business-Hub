// Vercel serverless entry point for the Express API.
// The build step compiles src/app.ts → dist/app.mjs (Express app, no HTTP server).
// Socket.io real-time features require a persistent server and won't run on Vercel
// serverless — the REST API and all admin/chat endpoints work normally.
import app from "../artifacts/api-server/dist/app.mjs";

export default app;
