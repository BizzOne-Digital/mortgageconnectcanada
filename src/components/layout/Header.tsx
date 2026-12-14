"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { LeadButton } from "@/components/forms/LeadProvider";
import { cn, telHref } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services", dropdown: true },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/contact", label: "Contact" },
];

export function Header({ services, phone, phoneDisplay, logoUrl, businessName }: { services: { title: string; slug: string }[]; phone: string; phoneDisplay: string; logoUrl?: string; businessName: string }) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [dd, setDd] = useState(false);
  const ddRef = useRef<HTMLLIElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setMobile(false); setDd(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { if (mobile) { setMobile(false); toggleRef.current?.focus(); } setDd(false); } };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [mobile]);
  useEffect(() => {
    if (!dd) return;
    const out = (e: MouseEvent) => { if (!ddRef.current?.contains(e.target as Node)) setDd(false); };
    document.addEventListener("mousedown", out);
    return () => document.removeEventListener("mousedown", out);
  }, [dd]);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-300", scrolled ? "bg-navy/95 shadow-[0_10px_30px_-12px_rgba(0,0,0,.6)] backdrop-blur" : "bg-gradient-to-b from-navy/95 to-navy/60")}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-ink">Skip to content</a>
      <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-4">
        <Logo logoUrl={logoUrl} name={businessName} />
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-3">
            {NAV.map((n) =>
              n.dropdown ? (
                <li key={n.href} ref={ddRef} className="relative" onMouseEnter={() => setDd(true)} onMouseLeave={() => setDd(false)}>
                  <div className="flex items-center">
                    <Link href={n.href} className={cn("group relative px-3 py-2 text-[0.95rem] text-white/90 transition hover:text-champagne", active(n.href) && "text-champagne")} aria-current={active(n.href) ? "page" : undefined}>
                      {n.label}
                      <Underline on={active(n.href)} />
                    </Link>
                    <button className="-ml-2 rounded p-1 text-white/80 hover:text-champagne" aria-expanded={dd} aria-controls="svc-menu" aria-label="Show services menu" onClick={() => setDd((v) => !v)}>
                      <ChevronDown className={cn("h-4 w-4 transition", dd && "rotate-180")} />
                    </button>
                  </div>
                  <div id="svc-menu" className={cn("absolute left-1/2 top-full w-72 -translate-x-1/2 pt-3 transition duration-200", dd ? "visible opacity-100" : "invisible -translate-y-1 opacity-0")}>
                    <ul className="overflow-hidden rounded border border-gold/30 bg-charcoal py-2 shadow-2xl">
                      {services.map((s) => (
                        <li key={s.slug}>
                          <Link href={`/services#${s.slug}`} onClick={() => setDd(false)} className="block px-5 py-2.5 text-sm text-white/85 transition hover:bg-white/5 hover:text-champagne focus-visible:bg-white/5">{s.title}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ) : (
                <li key={n.href}>
                  <Link href={n.href} className={cn("group relative px-3 py-2 text-[0.95rem] text-white/90 transition hover:text-champagne", active(n.href) && "text-champagne")} aria-current={active(n.href) ? "page" : undefined}>
                    {n.label}
                    <Underline on={active(n.href)} />
                  </Link>
                </li>
              )
            )}
          </ul>
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <a href={telHref(phone)} className="btn btn-outline h-11 min-h-0 rounded-full px-5 text-sm"><Phone className="h-4 w-4 text-champagne" aria-hidden="true" />{phoneDisplay}</a>
          <LeadButton kind="quote" className="btn btn-gold h-11 min-h-0 px-5 text-sm">Request a Quote <ArrowRight className="h-4 w-4" aria-hidden="true" /></LeadButton>
        </div>
        <button ref={toggleRef} className="rounded p-2 text-white lg:hidden" aria-label={mobile ? "Close menu" : "Open menu"} aria-expanded={mobile} aria-controls="mobile-nav" onClick={() => setMobile((v) => !v)}>
          {mobile ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <div id="mobile-nav" className={cn("fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 overflow-y-auto bg-navy transition duration-300 lg:hidden", mobile ? "visible translate-x-0 opacity-100" : "invisible translate-x-6 opacity-0")} aria-hidden={!mobile}>
        <nav aria-label="Mobile" className="container-x py-6">
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} tabIndex={mobile ? 0 : -1} onClick={() => setMobile(false)} className={cn("block py-4 font-serif text-xl", active(n.href) ? "text-champagne" : "text-white")}>{n.label}</Link>
                {n.dropdown && (
                  <ul className="mb-3 grid gap-1 pl-3">
                    {services.map((s) => (
                      <li key={s.slug}><Link href={`/services#${s.slug}`} tabIndex={mobile ? 0 : -1} onClick={() => setMobile(false)} className="block py-1.5 text-sm text-white/70 hover:text-champagne">{s.title}</Link></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-3">
            <a href={telHref(phone)} tabIndex={mobile ? 0 : -1} className="btn btn-outline"><Phone className="h-4 w-4" aria-hidden="true" /> Call {phoneDisplay}</a>
            <LeadButton kind="quote" tabIndex={mobile ? 0 : -1} className="btn btn-gold" onClickCapture={() => setMobile(false)}>Request a Quote</LeadButton>
          </div>
        </nav>
      </div>
    </header>
  );
}

function Underline({ on }: { on: boolean }) {
  return <span aria-hidden="true" className={cn("absolute inset-x-3 -bottom-0.5 h-[2px] origin-left bg-gradient-to-r from-champagne to-antique transition-transform duration-300 group-hover:scale-x-100", on ? "scale-x-100" : "scale-x-0")} />;
}
