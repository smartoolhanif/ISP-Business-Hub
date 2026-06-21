import { Router } from "express";
import { db } from "@workspace/db";
import { teamMembersTable, activityLogsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "./middleware";
import { toTeamResponse } from "./public";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const members = await db.select().from(teamMembersTable).orderBy(teamMembersTable.createdAt);
    res.json(members.map(toTeamResponse));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, designation, phone, whatsapp, description, photo } = req.body;
    if (!name || !designation || !phone || !whatsapp) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const [member] = await db.insert(teamMembersTable).values({
      name,
      designation,
      phone,
      whatsapp,
      description: description || null,
      photo: photo || null,
    }).returning();
    await logActivity(req, `Added team member: ${name}`);
    res.status(201).json(toTeamResponse(member));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [member] = await db.select().from(teamMembersTable).where(eq(teamMembersTable.id, id));
    if (!member) return res.status(404).json({ error: "Team member not found" });
    res.json(toTeamResponse(member));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, designation, phone, whatsapp, description, photo } = req.body;
    const updates: Partial<typeof teamMembersTable.$inferInsert> = {};
    if (name !== undefined) updates.name = name;
    if (designation !== undefined) updates.designation = designation;
    if (phone !== undefined) updates.phone = phone;
    if (whatsapp !== undefined) updates.whatsapp = whatsapp;
    if (description !== undefined) updates.description = description;
    if (photo !== undefined) updates.photo = photo;
    const [member] = await db.update(teamMembersTable).set(updates).where(eq(teamMembersTable.id, id)).returning();
    if (!member) return res.status(404).json({ error: "Team member not found" });
    await logActivity(req, `Updated team member: ${member.name}`);
    res.json(toTeamResponse(member));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [member] = await db.delete(teamMembersTable).where(eq(teamMembersTable.id, id)).returning();
    if (!member) return res.status(404).json({ error: "Team member not found" });
    await logActivity(req, `Removed team member: ${member.name}`);
    res.json({ success: true, message: "Team member deleted" });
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

export { router as teamRouter };
