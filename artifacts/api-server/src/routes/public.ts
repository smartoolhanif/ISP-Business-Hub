import { Router } from "express";
import { db } from "@workspace/db";
import { packagesTable, teamMembersTable, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/packages", async (req, res) => {
  try {
    const packages = await db.select().from(packagesTable).orderBy(packagesTable.createdAt);
    res.json(packages.map(toPackageResponse));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/team", async (req, res) => {
  try {
    const members = await db.select().from(teamMembersTable).orderBy(teamMembersTable.createdAt);
    res.json(members.map(toTeamResponse));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/settings", async (req, res) => {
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

function toPackageResponse(pkg: typeof packagesTable.$inferSelect) {
  return {
    id: pkg.id,
    image: pkg.image,
    packageName: pkg.packageName,
    speed: pkg.speed,
    price: parseFloat(pkg.price),
    installationCharge: parseFloat(pkg.installationCharge),
    description: pkg.description,
    createdAt: pkg.createdAt.toISOString(),
  };
}

function toTeamResponse(member: typeof teamMembersTable.$inferSelect) {
  return {
    id: member.id,
    photo: member.photo,
    name: member.name,
    designation: member.designation,
    phone: member.phone,
    whatsapp: member.whatsapp,
    description: member.description,
    createdAt: member.createdAt.toISOString(),
  };
}

function toSettingsResponse(s: typeof settingsTable.$inferSelect) {
  return {
    id: s.id,
    websiteName: s.websiteName,
    logo: s.logo,
    favicon: s.favicon,
    banner: s.banner,
    aboutText: s.aboutText,
    contactNumber: s.contactNumber,
    whatsappNumber: s.whatsappNumber,
    email: s.email,
    facebookLink: s.facebookLink,
    googleMap: s.googleMap,
    footerText: s.footerText,
  };
}

export { router as publicRouter, toPackageResponse, toTeamResponse, toSettingsResponse };
