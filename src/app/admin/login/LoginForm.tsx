"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      className="mt-6 space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError("");
        const fd = new FormData(e.currentTarget);
        try {
          const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }) });
          const d = await res.json().catch(() => ({}));
          if (!res.ok || !d.success) { setError(d.error || "Sign in failed."); setBusy(false); return; }
          router.replace("/admin");
          router.refresh();
        } catch {
          setError("Network error. Please try again.");
          setBusy(false);
        }
      }}
    >
      <label className="block"><span className="admin-label">Email</span><input name="email" type="email" autoComplete="username" required className="admin-input" /></label>
      <label className="block"><span className="admin-label">Password</span><input name="password" type="password" autoComplete="current-password" required className="admin-input" /></label>
      {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <button className="btn btn-gold w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign in</button>
    </form>
  );
}
