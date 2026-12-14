import { ResourceManager } from "@/components/admin/ResourceManager";
export default function Page() {
  return (
    <ResourceManager resource="testimonials" title="Testimonials" singular="Testimonial" desc="Only genuine client feedback. A testimonial appears publicly only when it is both Approved and Published."
      fields={[
        { key: "clientName", label: "Client name", type: "text", required: true },
        { key: "rating", label: "Rating (only if the client gave one)", type: "rating" },
        { key: "review", label: "Review", type: "textarea" },
        { key: "imageUrl", label: "Client photo (optional, with permission)", type: "image", folder: "misc" },
        { key: "isApproved", label: "Approved", type: "toggle" },
        { key: "isPublished", label: "Published", type: "toggle" },
        { key: "isFeatured", label: "Featured", type: "toggle" },
      ]}
      columns={[{ key: "clientName", label: "Client" }, { key: "review", label: "Review", type: "clip" }, { key: "rating", label: "Rating", type: "rating" }, { key: "source", label: "Source" }, { key: "isApproved", label: "Approved", type: "bool" }, { key: "isPublished", label: "Published", type: "bool" }]}
      filters={[
        { key: "isApproved", label: "Approved", options: [{ value: "true", label: "Approved" }, { value: "false", label: "Pending / rejected" }] },
        { key: "isPublished", label: "Published", options: [{ value: "true", label: "Yes" }, { value: "false", label: "No" }] },
        { key: "source", label: "Source", options: [{ value: "website", label: "Website submission" }, { value: "admin", label: "Added by admin" }] },
      ]}
      toggles={[{ key: "isApproved", on: "Approve", off: "Reject" }, { key: "isPublished", on: "Publish", off: "Unpublish" }, { key: "isFeatured", on: "Feature", off: "Unfeature" }]}
      defaults={{ clientName: "", rating: "", review: "", imageUrl: "", isApproved: true, isPublished: true, isFeatured: false }}
    />
  );
}
