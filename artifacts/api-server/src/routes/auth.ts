import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { adminsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

function toSessionAdmin(admin: typeof adminsTable.$inferSelect) {
  return {
    id: admin.id,
    fullName: admin.fullName,
    username: admin.username,
    role: admin.role,
    lastLogin: admin.lastLogin ? admin.lastLogin.toISOString() : null,
  };
}

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body as { username?: string; password?: string };
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password required" });
    }

    const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.username, username));
    if (!admin) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    if (admin.status === "inactive") {
      return res.status(401).json({ error: "Account is inactive" });
    }

    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    await db.update(adminsTable).set({ lastLogin: new Date() }).where(eq(adminsTable.id, admin.id));

    (req.session as any).adminId = admin.id;

    res.json(toSessionAdmin({ ...admin, lastLogin: new Date() }));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true, message: "Logged out" });
  });
});

router.get("/me", async (req, res) => {
  try {
    const adminId = (req.session as any).adminId;
    if (!adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.id, adminId));
    if (!admin || admin.status === "inactive") {
      return res.status(401).json({ error: "Not authenticated" });
    }
    res.json(toSessionAdmin(admin));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export { router as authRouter, toSessionAdmin };
