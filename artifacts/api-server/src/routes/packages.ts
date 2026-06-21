import { Router } from "express";
import { db } from "@workspace/db";
import { packagesTable, activityLogsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "./middleware";
import { toPackageResponse } from "./public";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const packages = await db.select().from(packagesTable).orderBy(packagesTable.createdAt);
    res.json(packages.map(toPackageResponse));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { packageName, speed, price, installationCharge, description, image } = req.body;
    if (!packageName || !speed || price === undefined || installationCharge === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const [pkg] = await db.insert(packagesTable).values({
      packageName,
      speed,
      price: String(price),
      installationCharge: String(installationCharge),
      description: description || null,
      image: image || null,
    }).returning();
    await logActivity(req, `Created package: ${packageName}`);
    res.status(201).json(toPackageResponse(pkg));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [pkg] = await db.select().from(packagesTable).where(eq(packagesTable.id, id));
    if (!pkg) return res.status(404).json({ error: "Package not found" });
    res.json(toPackageResponse(pkg));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { packageName, speed, price, installationCharge, description, image } = req.body;
    const updates: Partial<typeof packagesTable.$inferInsert> = {};
    if (packageName !== undefined) updates.packageName = packageName;
    if (speed !== undefined) updates.speed = speed;
    if (price !== undefined) updates.price = String(price);
    if (installationCharge !== undefined) updates.installationCharge = String(installationCharge);
    if (description !== undefined) updates.description = description;
    if (image !== undefined) updates.image = image;
    const [pkg] = await db.update(packagesTable).set(updates).where(eq(packagesTable.id, id)).returning();
    if (!pkg) return res.status(404).json({ error: "Package not found" });
    await logActivity(req, `Updated package: ${pkg.packageName}`);
    res.json(toPackageResponse(pkg));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [pkg] = await db.delete(packagesTable).where(eq(packagesTable.id, id)).returning();
    if (!pkg) return res.status(404).json({ error: "Package not found" });
    await logActivity(req, `Deleted package: ${pkg.packageName}`);
    res.json({ success: true, message: "Package deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

async function logActivity(req: any, action: string) {
  const adminId = (req.session as any).adminId;
  if (adminId) {
    await db.insert(activityLogsTable).values({ adminId, action });
  }
}

export { router as packagesRouter };
