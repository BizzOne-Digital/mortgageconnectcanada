export function SectionHeading({ eyebrow, title, intro, dark = false, align = "center", id }: { eyebrow: string; title: string; intro?: string; dark?: boolean; align?: "center" | "left"; id?: string }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className={`eyebrow ${dark ? "text-champagne" : "text-gold-deep"}`}>{eyebrow}</p>
      <h2 id={id} className={`h-section mt-3 ${dark ? "text-white" : "text-ink"}`}>{title}</h2>
      {intro && <p className={`mt-4 text-[1.02rem] leading-relaxed ${dark ? "text-white/75" : "text-slate"}`}>{intro}</p>}
    </div>
  );
}
