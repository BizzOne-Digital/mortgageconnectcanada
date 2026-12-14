import { ResourceManager } from "@/components/admin/ResourceManager";
export default function Page() {
  return (
    <ResourceManager resource="gallery" title="Gallery" singular="Image" desc="Shown on the About page (and featured images optionally on the homepage). Use illustrative images only — do not present stock homes as financed properties."
      fields={[
        { key: "imageUrl", label: "Image", type: "image", altKey: "altText", folder: "gallery" },
        { key: "caption", label: "Caption (optional)", type: "text", span: 2 },
        { key: "category", label: "Category (optional)", type: "text" },
        { key: "isPublished", label: "Published", type: "toggle" },
        { key: "isFeatured", label: "Featured on homepage", type: "toggle" },
      ]}
      columns={[{ key: "imageUrl", label: "Image", type: "image" }, { key: "altText", label: "Alt text", type: "clip" }, { key: "category", label: "Category" }, { key: "isPublished", label: "Published", type: "bool" }, { key: "isFeatured", label: "Featured", type: "bool" }]}
      filters={[{ key: "isPublished", label: "Published", options: [{ value: "true", label: "Yes" }, { value: "false", label: "No" }] }]}
      toggles={[{ key: "isPublished", on: "Publish", off: "Unpublish" }, { key: "isFeatured", on: "Feature", off: "Unfeature" }]}
      defaults={{ imageUrl: "", altText: "", caption: "", category: "", isPublished: true, isFeatured: false }}
    />
  );
}
