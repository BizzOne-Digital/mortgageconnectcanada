import { ResourceManager } from "@/components/admin/ResourceManager";
import { ICON_OPTIONS, SERVICE_OPTIONS } from "@/constants/site";
export default function Page() {
  return (
    <ResourceManager resource="services" title="Mortgage Services" singular="Service" desc="Services shown on the homepage, Services page, menu and footer. If none exist, built-in defaults are shown (run the seed script to make them editable)."
      fields={[
        { key: "title", label: "Title", type: "text", required: true },
        { key: "slug", label: "Slug (URL anchor)", type: "text", required: true, help: "e.g. home-purchase" },
        { key: "icon", label: "Icon", type: "select", options: ICON_OPTIONS },
        { key: "formOption", label: "Preselect in forms as", type: "select", options: SERVICE_OPTIONS },
        { key: "shortDescription", label: "Short description (cards)", type: "textarea" },
        { key: "description", label: "Detailed description (Services page)", type: "textarea" },
        { key: "benefits", label: "Benefit highlights", type: "list" },
        { key: "imageUrl", label: "Service image", type: "image", altKey: "imageAlt", folder: "pages" },
        { key: "isPublished", label: "Published", type: "toggle" },
        { key: "isFeatured", label: "Featured", type: "toggle" },
      ]}
      columns={[{ key: "imageUrl", label: "Image", type: "image" }, { key: "title", label: "Title" }, { key: "isPublished", label: "Published", type: "bool" }, { key: "isFeatured", label: "Featured", type: "bool" }]}
      filters={[{ key: "isPublished", label: "Published", options: [{ value: "true", label: "Yes" }, { value: "false", label: "No" }] }]}
      toggles={[{ key: "isPublished", on: "Publish", off: "Unpublish" }, { key: "isFeatured", on: "Feature", off: "Unfeature" }]}
      defaults={{ title: "", slug: "", icon: "House", formOption: "Other", shortDescription: "", description: "", benefits: [], imageUrl: "", imageAlt: "", isPublished: true, isFeatured: false }}
    />
  );
}
