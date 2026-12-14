import { z } from "zod";
import { handle, json, readJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { dbConnect } from "@/lib/mongodb";
import { smtpConfigured } from "@/lib/email";
import { HttpError } from "@/lib/auth";
import { notifyConsultation, notifyInquiry } from "@/services/notify.service";

export const runtime = "nodejs";
const schema = z.object({ type: z.enum(["inquiry", "consultation"]), id: z.string().regex(/^[a-f0-9]{24}$/) });

export const POST = handle(async (req: Request) => {
  await requireAdminApi(req);
  const { type, id } = schema.parse(await readJson(req));
  if (!smtpConfigured()) throw new HttpError(400, "SMTP is not configured. Add SMTP settings in your environment variables first.");
  await dbConnect();
  const status = type === "inquiry" ? await notifyInquiry(id) : await notifyConsultation(id);
  return json({ success: status === "sent", status, error: status === "sent" ? undefined : "Email could not be sent. Check SMTP settings and server logs." });
});
