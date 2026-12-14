import { after } from "next/server";
import { handle, json, readJson } from "@/lib/api";
import { contactSchema, quoteSchema } from "@/lib/validation";
import { dbConnect } from "@/lib/mongodb";
import { Inquiry } from "@/models";
import { DEDUPE_WINDOW_MS, dedupeKey, guardPublicSubmission } from "@/services/submission.service";
import { notifyInquiry } from "@/services/notify.service";

export const runtime = "nodejs";

export const POST = handle(async (req: Request) => {
  const body = (await readJson(req)) as { type?: string };
  const type = body?.type === "quote" ? "quote" : "contact";
  const data = type === "quote" ? quoteSchema.parse(body) : contactSchema.parse(body);
  const guard = await guardPublicSubmission(req, "inquiry", data);
  if (guard.spam) return json({ success: true });

  await dbConnect();
  const key = dedupeKey(type, data.email, data.mortgageService, data.message);
  const dup = await Inquiry.findOne({ dedupeKey: key, createdAt: { $gt: new Date(Date.now() - DEDUPE_WINDOW_MS) } }, { _id: 1 }).lean();
  if (dup) return json({ success: true, duplicate: true });

  const { company: _c, startedAt: _s, ...fields } = data;
  void _c; void _s;
  // Lead is saved first; email delivery happens afterwards and can never lose the lead.
  const doc = await Inquiry.create({ ...fields, inquiryType: type, dedupeKey: key, sourcePage: req.headers.get("referer")?.slice(0, 300) });
  after(() => notifyInquiry(String(doc._id)).catch((e) => console.error("[notify]", e)));
  return json({ success: true }, 201);
});
