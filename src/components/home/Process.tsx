import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";

const STEPS = [
  ["Tell Us About Your Goals", "Share your homeownership plans and mortgage requirements."],
  ["Explore Your Options", "Review mortgage solutions suited to your circumstances."],
  ["Prepare Your Application", "Receive guidance on the documentation and application process."],
  ["Move Forward with Confidence", "Get support throughout the mortgage process."],
];

export function Process() {
  return (
    <section aria-labelledby="process-title" className="relative overflow-hidden bg-charcoal py-20 text-white sm:py-24">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "url(/images/sections/mortgage-process.webp)", backgroundSize: "cover", backgroundPosition: "center" }} aria-hidden="true" />
      <div className="container-x relative">
        <SectionHeading id="process-title" dark eyebrow="How It Works" title="Your Mortgage Journey, Made Simpler" />
        <ol className="relative mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <span className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-gradient-to-r from-gold/0 via-gold/70 to-gold/0 lg:block" aria-hidden="true" />
          {STEPS.map(([t, d], i) => (
            <li key={t} className="relative">
              <Reveal delay={i * 0.12} className="flex flex-col items-center text-center">
                <span className="relative grid h-16 w-16 place-items-center rounded-full border border-gold bg-charcoal font-serif text-xl text-champagne shadow-[0_0_0_6px_rgba(18,28,38,1)]">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 font-serif text-xl">{t}</h3>
                <p className="mt-2 max-w-[240px] text-sm leading-relaxed text-white/70">{d}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
