import { after } from "next/server";
import { handle, json, readJson } from "@/lib/api";
import { HttpError } from "@/lib/auth";
import { consultationSchema } from "@/lib/validation";
import { dbConnect } from "@/lib/mongodb";
import { Consultation } from "@/models";
import { TIMEZONE } from "@/constants/site";
import { DEDUPE_WINDOW_MS, dedupeKey, guardPublicSubmission } from "@/services/submission.service";
import { notifyConsultation } from "@/services/notify.service";

export const runtime = "nodejs";

function todayInToronto() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export const POST = handle(async (req: Request) => {
  const data = consultationSchema.parse(await readJson(req));
  if (data.preferredDate < todayInToronto()) throw new HttpError(422, "Please choose today or a future date.");
  const guard = await guardPublicSubmission(req, "consultation", data);
  if (guard.spam) return json({ success: true });

  await dbConnect();
  const key = dedupeKey("consult", data.email, data.preferredDate, data.preferredTime);
  const dup = await Consultation.findOne({ dedupeKey: key, createdAt: { $gt: new Date(Date.now() - DEDUPE_WINDOW_MS) } }, { _id: 1 }).lean();
  if (dup) return json({ success: true, duplicate: true });

  const { company: _c, startedAt: _s, ...fields } = data;
  void _c; void _s;
  const doc = await Consultation.create({ ...fields, timezone: TIMEZONE, status: "Pending", dedupeKey: key });
  after(() => notifyConsultation(String(doc._id)).catch((e) => console.error("[notify]", e)));
  return json({ success: true }, 201);
});
