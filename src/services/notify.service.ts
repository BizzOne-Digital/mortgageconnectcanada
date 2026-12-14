import "server-only";
import { notificationRecipient, sendMail } from "@/lib/email";
import { getSettings } from "@/lib/data";
import { Consultation, Inquiry, type IConsultation, type IInquiry } from "@/models";
import { TIMEZONE } from "@/constants/site";

export async function notifyInquiry(id: string) {
  const doc = await Inquiry.findById(id).lean<IInquiry & { _id: unknown; createdAt: Date }>();
  if (!doc) return "failed";
  const settings = await getSettings();
  const label = doc.inquiryType === "quote" ? "New Mortgage Quote Request" : "New Mortgage Inquiry";
  const result = settings.notifyOnSubmission
    ? await sendMail(notificationRecipient(), `${label}: ${doc.fullName} — ${doc.mortgageService}`, label, [
        ["Name", doc.fullName],
        ["Email", doc.email],
        ["Phone", doc.phone],
        ["Service", doc.mortgageService],
        ["Preferred contact", doc.preferredContactMethod],
        ["Preferred time", doc.preferredContactTime],
        ["Est. property price", doc.estimatedPropertyPrice],
        ["Est. down payment", doc.estimatedDownPayment],
        ["Est. mortgage amount", doc.estimatedMortgageAmount],
        ["Message", doc.message],
        ["Received", new Date(doc.createdAt).toLocaleString("en-CA", { timeZone: TIMEZONE })],
      ], "", doc.email)
    : { status: "skipped" as const, error: "Notifications disabled in settings" };
  await Inquiry.updateOne({ _id: id }, { notificationStatus: result.status, notificationError: result.error ?? "" });
  if (settings.sendAcknowledgement && result.status === "sent") {
    await sendMail(doc.email, "We received your mortgage inquiry", "Thank you for contacting Mortgage Connect Canada", [["Service", doc.mortgageService]],
      `Hi ${doc.fullName}, thank you for reaching out. We have received your request and will contact you soon. This is an automated acknowledgement — submitting an inquiry is not a mortgage application or approval.`);
  }
  return result.status;
}

export async function notifyConsultation(id: string) {
  const doc = await Consultation.findById(id).lean<IConsultation & { _id: unknown }>();
  if (!doc) return "failed";
  const settings = await getSettings();
  const result = settings.notifyOnSubmission
    ? await sendMail(notificationRecipient(), `New Consultation Request: ${doc.fullName} — ${doc.preferredDate}`, "New Consultation Request (not yet confirmed)", [
        ["Name", doc.fullName],
        ["Email", doc.email],
        ["Phone", doc.phone],
        ["Service", doc.mortgageService],
        ["Preferred date", doc.preferredDate],
        ["Preferred time", `${doc.preferredTime} (${doc.timezone})`],
        ["Message", doc.message],
      ], "Confirm, reschedule or cancel this request from the admin dashboard.", doc.email)
    : { status: "skipped" as const, error: "Notifications disabled in settings" };
  await Consultation.updateOne({ _id: id }, { notificationStatus: result.status, notificationError: result.error ?? "" });
  return result.status;
}

export async function sendConsultationConfirmation(id: string) {
  const doc = await Consultation.findById(id).lean<IConsultation>();
  if (!doc?.confirmedDate) return "skipped";
  const when = new Date(doc.confirmedDate).toLocaleString("en-CA", { timeZone: TIMEZONE, dateStyle: "full", timeStyle: "short" });
  const r = await sendMail(doc.email, "Your mortgage consultation is confirmed", "Your consultation is confirmed", [["Date & time", `${when} (Toronto time)`], ["Topic", doc.mortgageService]],
    `Hi ${doc.fullName}, your consultation with Mortgage Connect Canada has been confirmed. If you need to reschedule, simply reply to this email or call 647-389-1711.`);
  return r.status;
}
