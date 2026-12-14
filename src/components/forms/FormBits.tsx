"use client";
import { useId, useState, type ReactNode } from "react";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { SERVICE_OPTIONS } from "@/constants/site";

export function Field({ label, error, children, hint, optional, id }: { label: string; error?: string; children: (p: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode; hint?: string; optional?: boolean; id?: string }) {
  const auto = useId();
  const fid = id ?? auto;
  const errId = `${fid}-err`;
  return (
    <div>
      <label htmlFor={fid} className="field-label">
        {label} {optional && <span className="font-normal text-slate">(optional)</span>}
      </label>
      {children({ id: fid, "aria-invalid": Boolean(error), "aria-describedby": error ? errId : undefined })}
      {hint && !error && <p className="mt-1 text-xs text-slate">{hint}</p>}
      {error && <p id={errId} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function ServiceSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className="field" {...props}>
      <option value="">Select a service</option>
      {SERVICE_OPTIONS.map((s) => <option key={s}>{s}</option>)}
    </select>
  );
}

export function Honeypot({ register }: { register: UseFormReturn<FieldValues>["register"] }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>Company<input tabIndex={-1} autoComplete="off" {...register("company")} /></label>
    </div>
  );
}

export function ConsentBox({ id, error, children, ...rest }: { id: string; error?: string; children: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-slate">
        <input id={id} type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#8a6420]" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-err` : undefined} {...rest} />
        <span>{children}</span>
      </label>
      {error && <p id={`${id}-err`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function SubmitButton({ loading, children }: { loading: boolean; children: ReactNode }) {
  return (
    <button type="submit" className="btn btn-gold w-full sm:w-auto" disabled={loading} aria-busy={loading}>
      {loading ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…</> : children}
    </button>
  );
}

export function FormAlert({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {message}
    </div>
  );
}

export function SuccessPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status" className="py-6 text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-gold-deep" strokeWidth={1.3} aria-hidden="true" />
      <h3 className="mt-4 font-serif text-2xl text-ink">{title}</h3>
      <div className="mx-auto mt-3 max-w-md text-slate">{children}</div>
    </div>
  );
}

/** Posts JSON, maps server field errors back into the form, and blocks double submits. */
export function useSubmit<T extends FieldValues>(form: UseFormReturn<T>, url: string, extra?: Record<string, unknown>) {
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [error, setError] = useState("");
  const submit = form.handleSubmit(async (values) => {
    if (status === "loading") return;
    setStatus("loading");
    setError("");
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, ...extra }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        if (data.fields) for (const [k, v] of Object.entries(data.fields)) form.setError(k as Path<T>, { message: String(v) });
        setError(data.error || "We couldn't send your request. Please try again or call us directly.");
        setStatus("idle");
        return;
      }
      setStatus("success");
      form.reset();
    } catch {
      setError("Network error. Please check your connection and try again, or call us directly.");
      setStatus("idle");
    }
  });
  return { submit, loading: status === "loading", success: status === "success", error, reset: () => setStatus("idle") };
}

export const PRIVACY_NOTE = "We use your information only to respond to your request. Please do not include SIN numbers, banking details or documents.";
