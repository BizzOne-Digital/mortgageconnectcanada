import "server-only";
import { dbConnect } from "@/lib/mongodb";
import { Consultation, GalleryImage, Inquiry, Testimonial } from "@/models";

export async function getDashboardStats() {
  await dbConnect();
  const [totalInquiries, newInquiries, quotes, consultations, pending, confirmed, published, pendingTestimonials, gallery, recentInq, recentCon] = await Promise.all([
    Inquiry.countDocuments({}),
    Inquiry.countDocuments({ status: "New" }),
    Inquiry.countDocuments({ inquiryType: "quote" }),
    Consultation.countDocuments({}),
    Consultation.countDocuments({ status: "Pending" }),
    Consultation.countDocuments({ status: "Confirmed" }),
    Testimonial.countDocuments({ isApproved: true, isPublished: true }),
    Testimonial.countDocuments({ isApproved: false, source: "website" }),
    GalleryImage.countDocuments({}),
    Inquiry.find({}, { fullName: 1, inquiryType: 1, mortgageService: 1, status: 1, createdAt: 1 }).sort({ createdAt: -1 }).limit(6).lean(),
    Consultation.find({}, { fullName: 1, mortgageService: 1, status: 1, preferredDate: 1, createdAt: 1 }).sort({ createdAt: -1 }).limit(6).lean(),
  ]);
  const activity = [
    ...recentInq.map((i) => ({ id: String(i._id), kind: i.inquiryType === "quote" ? "Quote request" : "Inquiry", name: i.fullName, detail: i.mortgageService, status: i.status, at: (i as { createdAt?: Date }).createdAt })),
    ...recentCon.map((c) => ({ id: String(c._id), kind: "Consultation", name: c.fullName, detail: `${c.mortgageService} · ${c.preferredDate}`, status: c.status, at: (c as { createdAt?: Date }).createdAt })),
  ]
    .sort((a, b) => new Date(b.at ?? 0).getTime() - new Date(a.at ?? 0).getTime())
    .slice(0, 8);
  return { totalInquiries, newInquiries, quotes, consultations, pending, confirmed, published, pendingTestimonials, gallery, activity };
}
