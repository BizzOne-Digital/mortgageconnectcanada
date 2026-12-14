import { Plus } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { JsonLd } from "./JsonLd";

/** Accessible accordion built on native <details>/<summary> — works without JavaScript. */
export function Faq({ items }: { items: { question: string; answer: string }[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="faq-title" className="bg-white py-20 sm:py-24">
      <div className="container-x max-w-4xl">
        <SectionHeading id="faq-title" eyebrow="FAQ" title="Frequently Asked Questions" />
        <div className="mt-12 divide-y divide-[#e8e2d4] border-y border-[#e8e2d4]">
          {items.map((f, i) => (
            <details key={i} className="faq group" name="faq">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-left text-[1.05rem] font-semibold text-ink transition hover:text-gold-deep">
                {f.question}
                <Plus className="faq-icon h-5 w-5 shrink-0 text-gold-deep transition-transform duration-300" aria-hidden="true" />
              </summary>
              <div className="faq-body"><div className="overflow-hidden"><p className="pb-6 pr-10 leading-relaxed text-slate">{f.answer}</p></div></div>
            </details>
          ))}
        </div>
      </div>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }} />
    </section>
  );
}
