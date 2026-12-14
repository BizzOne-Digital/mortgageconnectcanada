"use client";
import { useState } from "react";
import { adminFetch } from "./client";
import { PageHead, useAdminUi } from "./ui";

export function AccountForm({ name, email }: { name: string; email: string }) {
  const { toast } = useAdminUi();
  const [f, setF] = useState({ name, currentPassword: "", newPassword: "", confirm: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (f.newPassword !== f.confirm) return setErr({ confirm: "Passwords do not match." });
    setBusy(true);
    setErr({});
    const d = await adminFetch("/api/admin/account", { method: "PUT", json: { name: f.name, currentPassword: f.currentPassword, newPassword: f.newPassword } });
    setBusy(false);
    if (!d.success) { setErr(d.fields ?? {}); return toast("error", d.error || "Update failed."); }
    toast("success", "Password updated. Other sessions were signed out.");
    setF({ ...f, currentPassword: "", newPassword: "", confirm: "" });
  };
  const input = (k: keyof typeof f, label: string, type = "password", auto = "") => (
    <label className="block"><span className="admin-label">{label}</span><input type={type} autoComplete={auto} className="admin-input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />{err[k] && <span className="text-sm text-red-700">{err[k]}</span>}</label>
  );
  return (
    <div className="max-w-lg">
      <PageHead title="Account Settings" desc={`Signed in as ${email}`} />
      <form className="admin-card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); save(); }}>
        {input("name", "Display name", "text", "name")}
        {input("currentPassword", "Current password", "password", "current-password")}
        {input("newPassword", "New password (12+ characters, letters and numbers)", "password", "new-password")}
        {input("confirm", "Confirm new password", "password", "new-password")}
        <button className="admin-btn admin-btn-primary" disabled={busy}>Update account</button>
      </form>
    </div>
  );
}
