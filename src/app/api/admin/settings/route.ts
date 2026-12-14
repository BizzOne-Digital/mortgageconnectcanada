import { handle, json, readJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { dbConnect } from "@/lib/mongodb";
import { invalidate, TAGS } from "@/lib/cache";
import { settingsSchema } from "@/lib/validation";
import { releaseUpload } from "@/lib/uploads";
import { smtpConfigured } from "@/lib/email";
import { DEFAULT_SETTINGS } from "@/constants/site";
import { WebsiteSettings } from "@/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = handle(async (req: Request) => {
  await requireAdminApi(req);
  await dbConnect();
  const doc = await WebsiteSettings.findOne({ key: "main" }, { data: 1 }).lean();
  // SMTP secrets live only in environment variables and are never returned.
  return json({ success: true, settings: { ...DEFAULT_SETTINGS, ...((doc?.data as object) ?? {}) }, smtpConfigured: smtpConfigured(), notificationEmail: process.env.NOTIFICATION_EMAIL || "" });
});

export const PUT = handle(async (req: Request) => {
  await requireAdminApi(req);
  const data = settingsSchema.parse(await readJson(req, 200_000));
  await dbConnect();
  const before = await WebsiteSettings.findOne({ key: "main" }, { data: 1 }).lean();
  await WebsiteSettings.updateOne({ key: "main" }, { $set: { data } }, { upsert: true });
  const oldLogo = (before?.data as { logoUrl?: string } | undefined)?.logoUrl;
  if (oldLogo && oldLogo !== data.logoUrl) await releaseUpload(oldLogo);
  invalidate(TAGS.settings);
  return json({ success: true });
});
