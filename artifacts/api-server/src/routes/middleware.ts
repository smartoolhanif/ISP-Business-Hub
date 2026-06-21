import type { Request, Response, NextFunction } from "express";
import { db } from "@workspace/db";
import { adminsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const adminId = (req.session as any).adminId;
  if (!adminId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.id, adminId));
  if (!admin || admin.status === "inactive") {
    return res.status(401).json({ error: "Not authenticated" });
  }
  (req as any).admin = admin;
  next();
}

export async function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  const admin = (req as any).admin;
  if (!admin || admin.role !== "super_admin") {
    return res.status(403).json({ error: "Forbidden: Super admin required" });
  }
  next();
}
