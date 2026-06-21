import { Router } from "express";
import { db } from "@workspace/db";
import { adminsTable, packagesTable, teamMembersTable, activityLogsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { requireAuth } from "./middleware";
import { toSessionAdmin } from "./auth";

const router = Router();

router.get("/dashboard", requireAuth, async (req, res) => {
  try {
    const adminId = (req.session as any).adminId;
    const [[{ count: totalPackages }], [{ count: totalTeamMembers }], [{ count: totalAdmins }], [admin]] =
      await Promise.all([
        db.select({ count: db.$count(packagesTable) }).from(packagesTable),
        db.select({ count: db.$count(teamMembersTable) }).from(teamMembersTable),
        db.select({ count: db.$count(adminsTable) }).from(adminsTable),
        db.select().from(adminsTable).where(eq(adminsTable.id, adminId)),
      ]);
    res.json({
      totalPackages: Number(totalPackages),
      totalTeamMembers: Number(totalTeamMembers),
      totalAdmins: Number(totalAdmins),
      currentAdmin: toSessionAdmin(admin),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/activity", requireAuth, async (req, res) => {
  try {
    const logs = await db
      .select({
        id: activityLogsTable.id,
        adminId: activityLogsTable.adminId,
        adminName: adminsTable.fullName,
        action: activityLogsTable.action,
        createdAt: activityLogsTable.createdAt,
      })
      .from(activityLogsTable)
      .leftJoin(adminsTable, eq(activityLogsTable.adminId, adminsTable.id))
      .orderBy(desc(activityLogsTable.createdAt))
      .limit(50);

    res.json(
      logs.map((l) => ({
        id: l.id,
        adminId: l.adminId,
        adminName: l.adminName ?? "Unknown",
        action: l.action,
        createdAt: l.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export { router as statsRouter };
