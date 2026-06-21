import { pgTable, serial, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  websiteName: text("website_name").notNull().default("SwiftNet WiFi"),
  logo: text("logo"),
  favicon: text("favicon"),
  banner: text("banner"),
  aboutText: text("about_text"),
  contactNumber: text("contact_number"),
  whatsappNumber: text("whatsapp_number"),
  email: text("email"),
  facebookLink: text("facebook_link"),
  googleMap: text("google_map"),
  footerText: text("footer_text"),
});

export const insertSettingsSchema = createInsertSchema(settingsTable).omit({
  id: true,
});

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settingsTable.$inferSelect;
