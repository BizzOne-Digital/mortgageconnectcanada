import { handle, json, readJson } from "@/lib/api";
import { testimonialSubmitSchema } from "@/lib/validation";
import { dbConnect } from "@/lib/mongodb";
import { Testimonial } from "@/models";
import { guardPublicSubmission } from "@/services/submission.service";

export const runtime = "nodejs";

// Public submissions are stored as pending (not approved, not published) until an admin reviews them.
export const POST = handle(async (req: Request) => {
  const data = testimonialSubmitSchema.parse(await readJson(req));
  const guard = await guardPublicSubmission(req, "testimonial", data);
  if (guard.spam) return json({ success: true });
  await dbConnect();
  await Testimonial.create({ clientName: data.clientName, rating: data.rating, review: data.review, source: "website", isApproved: false, isPublished: false });
  return json({ success: true }, 201);
});
