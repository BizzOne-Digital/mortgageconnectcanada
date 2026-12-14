"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarCheck, FileText, Gauge, HelpCircle, Image as ImageIcon, Images, Inbox, LayoutTemplate, ListChecks, LogOut, Menu, MessageSquareQuote, Settings, UserCog, X } from "lucide-react";
import { csrfToken } from "./client";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: Gauge },
  { href: "/admin/content", label: "Page Content", icon: LayoutTemplate },
  { href: "/admin/services", label: "Mortgage Services", icon: ListChecks },
  { href: "/admin/quotes", label: "Quote Requests", icon: FileText },
  { href: "/admin/inquiries", label: "Contact Inquiries", icon: Inbox },
  { href: "/admin/consultations", label: "Consultations", icon: CalendarCheck },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
  { href: "/admin/account", label: "Account Settings", icon: UserCog },
];

export function AdminNav({ name }: { name: string }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST", headers: { "x-csrf-token": csrfToken() } });
    router.replace("/admin/login");
    router.refresh();
  };
  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="border-b border-white/10 px-5 py-5">
        <p className="font-serif text-lg text-white">Mortgage Connect</p>
        <p className="text-xs tracking-[0.3em] text-[#F5D78A]">ADMIN</p>
      </div>
      <ul className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {LINKS.map(({ href, label, icon: I }) => {
          const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded px-3 py-2 text-sm transition ${active ? "bg-[#D4AF37]/15 text-[#F5D78A]" : "text-white/75 hover:bg-white/5 hover:text-white"}`}>
                <I className="h-4 w-4" /> {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-white/10 p-3">
        <p className="px-3 pb-2 text-xs text-white/50">Signed in as {name}</p>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded px-3 py-2 text-sm text-white/75 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Logout</button>
        <Link href="/" target="_blank" className="mt-1 block px-3 text-xs text-white/50 hover:text-white">View website ↗</Link>
      </div>
    </nav>
  );
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-[#0B151F] lg:block">{nav}</aside>
      <div className="sticky top-0 z-40 flex items-center justify-between bg-[#0B151F] px-4 py-3 text-white lg:hidden">
        <span className="font-serif">Mortgage Connect Admin</span>
        <button onClick={() => setOpen(true)} aria-label="Open admin menu" aria-expanded={open}><Menu className="h-6 w-6" /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="h-full w-72 bg-[#0B151F]" onClick={(e) => e.stopPropagation()}>
            <button className="absolute left-60 top-4 text-white" onClick={() => setOpen(false)} aria-label="Close admin menu"><X className="h-6 w-6" /></button>
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
