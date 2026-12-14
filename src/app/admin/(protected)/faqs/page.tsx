import { ResourceManager } from "@/components/admin/ResourceManager";
export default function Page() {
  return (
    <ResourceManager resource="faqs" title="FAQs" singular="FAQ" desc="Questions shown on the homepage. If none exist, the built-in defaults are shown."
      fields={[
        { key: "question", label: "Question", type: "text", required: true, span: 2 },
        { key: "answer", label: "Answer", type: "textarea", help: "Avoid promising approval, specific rates or savings." },
        { key: "isPublished", label: "Published", type: "toggle" },
      ]}
      columns={[{ key: "question", label: "Question", type: "clip" }, { key: "isPublished", label: "Published", type: "bool" }]}
      toggles={[{ key: "isPublished", on: "Publish", off: "Unpublish" }]}
      defaults={{ question: "", answer: "", isPublished: true }}
    />
  );
}
