import Link from "next/link";
import { CalendarCheck, CalendarClock, FileText, Images, Inbox, MessageSquareQuote, Sparkles, Star } from "lucide-react";
import { getDashboardStats } from "@/services/stats.service";
import { smtpConfigured } from "@/lib/email";

export default async function Dashboard() {
  const s = await getDashboardStats();
  const cards = [
    { label: "Total inquiries", value: s.totalInquiries, icon: Inbox, href: "/admin/inquiries" },
    { label: "New (uncontacted)", value: s.newInquiries, icon: Sparkles, href: "/admin/inquiries", warn: s.newInquiries > 0 },
    { label: "Quote requests", value: s.quotes, icon: FileText, href: "/admin/quotes" },
    { label: "Consultation requests", value: s.consultations, icon: CalendarClock, href: "/admin/consultations" },
    { label: "Pending consultations", value: s.pending, icon: CalendarClock, href: "/admin/consultations", warn: s.pending > 0 },
    { label: "Confirmed consultations", value: s.confirmed, icon: CalendarCheck, href: "/admin/consultations" },
    { label: "Published testimonials", value: s.published, icon: Star, href: "/admin/testimonials" },
    { label: "Gallery images", value: s.gallery, icon: Images, href: "/admin/gallery" },
  ];
  return (
    <div>
      <h1 className="font-serif text-3xl">Dashboard</h1>
      <p className="mt-1 text-sm text-slate">Live figures from the database.</p>
      {!smtpConfigured() && <p className="mt-4 rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Email alerts are off because SMTP is not configured. New leads are still saved here — check this dashboard regularly.</p>}
      {s.pendingTestimonials > 0 && <Link href="/admin/testimonials" className="mt-4 flex items-center gap-2 rounded border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900"><MessageSquareQuote className="h-4 w-4" /> {s.pendingTestimonials} testimonial submission(s) waiting for review.</Link>}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: I, href, warn }) => (
          <li key={label}>
            <Link href={href} className={`admin-card flex items-center gap-4 p-5 transition hover:shadow-md ${warn ? "border-l-4 border-l-[#D4AF37]" : ""}`}>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-[#f6ecd2] text-[#8a6420]"><I className="h-5 w-5" /></span>
              <span><span className="block text-2xl font-semibold">{value}</span><span className="text-sm text-slate">{label}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      <section className="admin-card mt-8">
        <h2 className="border-b px-5 py-4 font-semibold">Recent activity</h2>
        {s.activity.length === 0 ? <p className="p-5 text-sm text-slate">No submissions yet.</p> : (
          <ul className="divide-y">
            {s.activity.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                <span><strong>{a.name}</strong> · {a.kind} · <span className="text-slate">{a.detail}</span></span>
                <span className="text-slate">{a.status} · {a.at ? new Date(a.at).toLocaleString("en-CA", { timeZone: "America/Toronto", dateStyle: "medium", timeStyle: "short" }) : ""}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
