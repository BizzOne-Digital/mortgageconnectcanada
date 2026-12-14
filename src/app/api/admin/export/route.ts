import { isValidObjectId } from "mongoose";
import { handle } from "@/lib/api";
import { HttpError, requireAdminApi } from "@/lib/auth";
import { dbConnect } from "@/lib/mongodb";
import { Consultation, Inquiry } from "@/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function csvCell(v: unknown) {
  let s = v instanceof Date ? v.toISOString() : String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // Prevent spreadsheet formula injection.
  return `"${s.replace(/"/g, '""')}"`;
}

// GET /api/admin/export?type=inquiries|consultations&ids=a,b,c  (ids optional = all matching)
export const GET = handle(async (req: Request) => {
  await requireAdminApi(req);
  const sp = new URL(req.url).searchParams;
  const type = sp.get("type") === "consultations" ? "consultations" : "inquiries";
  const ids = (sp.get("ids") || "").split(",").filter(Boolean);
  if (ids.some((id) => !isValidObjectId(id))) throw new HttpError(400, "Invalid id list.");
  await dbConnect();
  const filter: Record<string, unknown> = ids.length ? { _id: { $in: ids } } : {};
  const kind = sp.get("inquiryType");
  if (type === "inquiries" && (kind === "quote" || kind === "contact")) filter.inquiryType = kind;
  const cols =
    type === "inquiries"
      ? ["createdAt", "inquiryType", "status", "fullName", "email", "phone", "mortgageService", "preferredContactMethod", "preferredContactTime", "estimatedPropertyPrice", "estimatedDownPayment", "estimatedMortgageAmount", "message", "internalNotes"]
      : ["createdAt", "status", "fullName", "email", "phone", "mortgageService", "preferredDate", "preferredTime", "confirmedDate", "timezone", "message", "internalNotes"];
  const model = type === "inquiries" ? Inquiry : Consultation;
  const rows = await (model as typeof Inquiry).find(filter, Object.fromEntries(cols.map((c) => [c, 1]))).sort({ createdAt: -1 }).limit(5000).lean<Record<string, unknown>[]>();
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\r\n");
  return new Response("﻿" + csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${type}-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
});
