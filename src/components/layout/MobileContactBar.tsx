import { FileText, Phone } from "lucide-react";
import { LeadButton } from "@/components/forms/LeadProvider";
import { telHref } from "@/lib/utils";

/** Fixed bottom bar on small screens. The layout adds bottom padding so it never covers content. */
export function MobileContactBar({ phone }: { phone: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-gold/30 bg-navy/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <a href={telHref(phone)} className="flex h-14 items-center justify-center gap-2 text-sm font-semibold text-white"><Phone className="h-4 w-4 text-champagne" aria-hidden="true" /> Call Now</a>
      <LeadButton kind="quote" className="flex h-14 items-center justify-center gap-2 text-sm font-semibold text-navy" style={{ background: "var(--gold-gradient)" }}><FileText className="h-4 w-4" aria-hidden="true" /> Request a Quote</LeadButton>
    </div>
  );
}
