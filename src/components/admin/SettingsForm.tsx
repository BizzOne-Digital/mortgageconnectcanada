"use client";
import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { adminFetch } from "./client";
import { Badge, PageHead, useAdminUi } from "./ui";
import { ImageUpload } from "./ImageUpload";
import type { SiteSettings } from "@/constants/site";

export function SettingsForm() {
  const { toast } = useAdminUi();
  const [s, setS] = useState<SiteSettings | null>(null);
  const [smtp, setSmtp] = useState(false);
  const [notifyTo, setNotifyTo] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => {
    adminFetch<{ settings: SiteSettings; smtpConfigured: boolean; notificationEmail: string }>("/api/admin/settings").then((d) => {
      if (d.success) { setS(d.settings); setSmtp(d.smtpConfigured); setNotifyTo(d.notificationEmail); } else toast("error", d.error || "Could not load settings.");
    });
  }, [toast]);
  if (!s) return <Loader2 className="h-5 w-5 animate-spin" />;

  const txt = (k: keyof SiteSettings, label: string, area = false) => (
    <label className="block">
      <span className="admin-label">{label}</span>
      {area ? <textarea rows={k === "privacyPolicy" ? 14 : 4} className="admin-input" value={String(s[k])} onChange={(e) => setS({ ...s, [k]: e.target.value })} /> : <input className="admin-input" value={String(s[k])} onChange={(e) => setS({ ...s, [k]: e.target.value })} />}
      {errors[k] && <span className="text-sm text-red-700">{errors[k]}</span>}
    </label>
  );
  const save = async () => {
    setSaving(true);
    setErrors({});
    const d = await adminFetch("/api/admin/settings", { method: "PUT", json: s });
    setSaving(false);
    if (!d.success) { setErrors(d.fields ?? {}); return toast("error", d.error || "Save failed."); }
    toast("success", "Settings saved. The website has been updated.");
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }}>
      <PageHead title="Website Settings" desc="Business details, licensing, policies and notifications." actions={<button className="admin-btn admin-btn-primary" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Save settings</button>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="admin-card space-y-4 p-6">
          <h2 className="font-semibold">Business</h2>
          {txt("businessName", "Business name")}
          <ImageUpload label="Logo (leave empty to use the built-in text logo)" folder="misc" value={s.logoUrl} onChange={(v) => setS({ ...s, logoUrl: v })} aspect="aspect-[4/1]" />
          {txt("phone", "Phone (full)")}
          {txt("phoneDisplay", "Phone (short display)")}
          {txt("email", "Email")}
          {txt("serviceArea", "Service area")}
          {txt("whatsapp", "WhatsApp number (digits with country code, e.g. 16473891711; empty hides the button)")}
          {txt("promoText", "Green promo banner text (empty hides it)", true)}
        </section>
        <section className="admin-card space-y-4 p-6">
          <h2 className="font-semibold">Licensing</h2>
          {txt("mortgageAgent", "Mortgage agent name")}
          {txt("agentTitle", "Agent title")}
          {txt("agentLicense", "Agent license #")}
          {txt("brokerageName", "Brokerage name")}
          {txt("agentInstagram", "Agent personal Instagram URL (shown on the About page)")}
          {txt("brokerageLicense", "Brokerage FSRA license #")}
          {txt("brokerageAddress", "Brokerage address")}
          {txt("brokeragePhone", "Brokerage office phone")}
          <ImageUpload label="Brokerage logo (optional)" folder="misc" value={s.brokerageLogoUrl} onChange={(v) => setS({ ...s, brokerageLogoUrl: v })} aspect="aspect-[3/1]" />
          <p className="rounded bg-amber-50 p-3 text-xs text-amber-900">Licensing details and brokerage disclosures must be confirmed by the agent and brokerage before launch.</p>
        </section>
        <section className="admin-card space-y-4 p-6 lg:col-span-2">
          <h2 className="font-semibold">Interest rates (shown on the home page; remove all rows to hide the section)</h2>
          {(s.rates ?? []).map((r, i) => (
            <div key={i} className="grid grid-cols-[1fr_140px_auto] items-end gap-3">
              <label className="block"><span className="admin-label">Term / product</span><input className="admin-input" placeholder="5-Year Fixed" value={r.label} onChange={(e) => setS({ ...s, rates: s.rates.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} /></label>
              <label className="block"><span className="admin-label">Rate</span><input className="admin-input" placeholder="4.39%" value={r.rate} onChange={(e) => setS({ ...s, rates: s.rates.map((x, j) => (j === i ? { ...x, rate: e.target.value } : x)) })} /></label>
              <button type="button" className="admin-btn" aria-label="Remove rate" onClick={() => setS({ ...s, rates: s.rates.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          {errors.rates && <span className="text-sm text-red-700">{errors.rates}</span>}
          <button type="button" className="admin-btn" onClick={() => setS({ ...s, rates: [...(s.rates ?? []), { label: "", rate: "" }] })}><Plus className="h-4 w-4" /> Add rate</button>
          {txt("ratesUpdated", "Last updated (e.g. December 17, 2026)")}
          {txt("ratesNote", "Note shown under the rates", true)}
        </section>
        <section className="admin-card space-y-4 p-6">
          <h2 className="font-semibold">Social media (shown only when filled in)</h2>
          {(["facebook", "instagram", "tiktok", "linkedin", "youtube"] as const).map((k) => (
            <label key={k} className="block"><span className="admin-label capitalize">{k} URL</span><input className="admin-input" placeholder="https://" value={s.socialLinks[k] ?? ""} onChange={(e) => setS({ ...s, socialLinks: { ...s.socialLinks, [k]: e.target.value } })} />{errors[`socialLinks.${k}`] && <span className="text-sm text-red-700">{errors[`socialLinks.${k}`]}</span>}</label>
          ))}
        </section>
        <section className="admin-card space-y-4 p-6">
          <h2 className="font-semibold">Default SEO</h2>
          <label className="block"><span className="admin-label">Default title</span><input className="admin-input" value={s.defaultSEO.title} onChange={(e) => setS({ ...s, defaultSEO: { ...s.defaultSEO, title: e.target.value } })} /></label>
          <label className="block"><span className="admin-label">Default description</span><textarea rows={3} className="admin-input" value={s.defaultSEO.description} onChange={(e) => setS({ ...s, defaultSEO: { ...s.defaultSEO, description: e.target.value } })} /></label>
          <h2 className="pt-2 font-semibold">Email notifications</h2>
          <p className="text-sm">SMTP: {smtp ? <Badge tone="green">Configured</Badge> : <Badge tone="amber">Not configured</Badge>} {notifyTo && <span className="text-slate">· alerts go to {notifyTo}</span>}</p>
          <p className="text-xs text-slate">SMTP credentials are set as environment variables on the server and are never shown here. Submissions are always saved even if email fails.</p>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.notifyOnSubmission} onChange={(e) => setS({ ...s, notifyOnSubmission: e.target.checked })} /> Email me when a new inquiry or consultation request arrives</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.sendAcknowledgement} onChange={(e) => setS({ ...s, sendAcknowledgement: e.target.checked })} /> Send an automatic acknowledgement email to people who submit an inquiry</label>
        </section>
        <section className="admin-card space-y-4 p-6 lg:col-span-2">
          <h2 className="font-semibold">Policies</h2>
          {txt("disclaimer", "Website disclaimer", true)}
          {txt("privacyPolicy", "Privacy policy", true)}
        </section>
      </div>
    </form>
  );
}
