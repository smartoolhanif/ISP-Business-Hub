import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { adminsTable, activityLogsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireSuperAdmin } from "./middleware";
import { toSessionAdmin } from "./auth";

const router = Router();

router.use(requireAuth);

function toAdminResponse(admin: typeof adminsTable.$inferSelect) {
  return {
    id: admin.id,
    fullName: admin.fullName,
    username: admin.username,
    role: admin.role,
    status: admin.status,
    lastLogin: admin.lastLogin ? admin.lastLogin.toISOString() : null,
    createdAt: admin.createdAt.toISOString(),
  };
}

router.get("/", requireSuperAdmin, async (req, res) => {
  try {
    const admins = await db.select().from(adminsTable).orderBy(adminsTable.createdAt);
    res.json(admins.map(toAdminResponse));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireSuperAdmin, async (req, res) => {
  try {
    const { fullName, username, password, role } = req.body;
    if (!fullName || !username || !password || !role) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const existing = await db.select().from(adminsTable).where(eq(adminsTable.username, username));
    if (existing.length > 0) {
      return res.status(400).json({ error: "Username already taken" });
    }
    const hashed = await bcrypt.hash(password, 12);
    const [admin] = await db.insert(adminsTable).values({
      fullName,
      username,
      password: hashed,
      role,
      status: "active",
    }).returning();
    const adminId = (req.session as any).adminId;
    if (adminId) {
      await db.insert(activityLogsTable).values({ adminId, action: `Created admin: ${username}` });
    }
    res.status(201).json(toAdminResponse(admin));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", requireSuperAdmin, async (req, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.id, id));
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    res.json(toAdminResponse(admin));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", requireSuperAdmin, async (req, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const { fullName, username, password, role, status } = req.body;
    const updates: Partial<typeof adminsTable.$inferInsert> = {};
    if (fullName !== undefined) updates.fullName = fullName;
    if (username !== undefined) {
      const existing = await db.select().from(adminsTable).where(eq(adminsTable.username, username));
      if (existing.length > 0 && existing[0].id !== id) {
        return res.status(400).json({ error: "Username already taken" });
      }
      updates.username = username;
    }
    if (password) updates.password = await bcrypt.hash(password, 12);
    if (role !== undefined) updates.role = role;
    if (status !== undefined) updates.status = status;
    const [admin] = await db.update(adminsTable).set(updates).where(eq(adminsTable.id, id)).returning();
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    const actingAdminId = (req.session as any).adminId;
    if (actingAdminId) {
      await db.insert(activityLogsTable).values({ adminId: actingAdminId, action: `Updated admin: ${admin.username}` });
    }
    res.json(toAdminResponse(admin));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", requireSuperAdmin, async (req, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const actingAdminId = (req.session as any).adminId;
    if (id === actingAdminId) {
      return res.status(400).json({ error: "Cannot delete your own account" });
    }
    const [admin] = await db.delete(adminsTable).where(eq(adminsTable.id, id)).returning();
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    if (actingAdminId) {
      await db.insert(activityLogsTable).values({ adminId: actingAdminId, action: `Deleted admin: ${admin.username}` });
    }
    res.json({ success: true, message: "Admin deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export { router as adminsRouter };
