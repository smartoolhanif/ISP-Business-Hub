import { Router } from "express";
import { db } from "@workspace/db";
import { settingsTable, activityLogsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "./middleware";
import { toSettingsResponse } from "./public";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const [settings] = await db.select().from(settingsTable).where(eq(settingsTable.id, 1));
    if (!settings) {
      const [created] = await db.insert(settingsTable).values({ websiteName: "SwiftNet WiFi" }).returning();
      return res.json(toSettingsResponse(created));
    }
    res.json(toSettingsResponse(settings));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/", requireAuth, async (req, res) => {
  try {
    const updates: Partial<typeof settingsTable.$inferInsert> = {};
    const fields = ["websiteName", "logo", "favicon", "banner", "aboutText", "contactNumber", "whatsappNumber", "email", "facebookLink", "googleMap", "footerText"] as const;
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        (updates as any)[field] = req.body[field];
      }
    }
    const existing = await db.select().from(settingsTable).where(eq(settingsTable.id, 1));
    let settings;
    if (existing.length === 0) {
      [settings] = await db.insert(settingsTable).values({ websiteName: "SwiftNet WiFi", ...updates }).returning();
    } else {
      [settings] = await db.update(settingsTable).set(updates).where(eq(settingsTable.id, 1)).returning();
    }
    const adminId = (req.session as any).adminId;
    if (adminId) {
      await db.insert(activityLogsTable).values({ adminId, action: "Updated website settings" });
    }
    res.json(toSettingsResponse(settings));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export { router as settingsRouter };
