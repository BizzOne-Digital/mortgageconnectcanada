"use client";
import { useMemo } from "react";
import { useForm, type FieldValues, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { consultationSchema } from "@/lib/validation";
import { TIMEZONE } from "@/constants/site";
import { ConsentBox, Field, FormAlert, Honeypot, PRIVACY_NOTE, ServiceSelect, SubmitButton, SuccessPanel, useSubmit } from "./FormBits";

type In = z.input<typeof consultationSchema>;
const TIMES = ["Morning (9am–12pm)", "Afternoon (12pm–4pm)", "Evening (4pm–7pm)"] as const;

export function ConsultationForm({ service = "", onDone }: { service?: string; onDone?: () => void }) {
  const today = useMemo(() => new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()), []);
  const form = useForm<In>({ resolver: zodResolver(consultationSchema), defaultValues: { mortgageService: service as In["mortgageService"], startedAt: Date.now() } });
  const { register, formState: { errors } } = form;
  const s = useSubmit(form, "/api/consultations");
  if (s.success)
    return (
      <SuccessPanel title="Your consultation request was received">
        <p>This is a <strong>request</strong>, not a confirmed appointment. We&apos;ll contact you to confirm a date and time that works for you (Toronto time).</p>
        {onDone && <button className="btn btn-outline-dark mt-6" onClick={onDone}>Close</button>}
      </SuccessPanel>
    );
  return (
    <form onSubmit={s.submit} noValidate className="relative grid gap-4 sm:grid-cols-2">
      <Honeypot register={(form as unknown as UseFormReturn<FieldValues>).register} />
      <Field label="Full name" error={errors.fullName?.message}>{(p) => <input {...p} className="field" autoComplete="name" {...register("fullName")} />}</Field>
      <Field label="Email" error={errors.email?.message}>{(p) => <input {...p} type="email" className="field" autoComplete="email" {...register("email")} />}</Field>
      <Field label="Phone" error={errors.phone?.message}>{(p) => <input {...p} type="tel" className="field" autoComplete="tel" {...register("phone")} />}</Field>
      <Field label="Mortgage service" error={errors.mortgageService?.message}>{(p) => <ServiceSelect {...p} {...register("mortgageService")} />}</Field>
      <Field label="Preferred date" error={errors.preferredDate?.message} hint="Eastern Time (Toronto)">{(p) => <input {...p} type="date" min={today} className="field" {...register("preferredDate")} />}</Field>
      <Field label="Preferred time" error={errors.preferredTime?.message}>
        {(p) => (
          <select {...p} className="field" {...register("preferredTime")} defaultValue="">
            <option value="">Select a time</option>
            {TIMES.map((t) => <option key={t}>{t}</option>)}
          </select>
        )}
      </Field>
      <div className="sm:col-span-2">
        <Field label="Message" optional error={errors.message?.message}>{(p) => <textarea {...p} rows={3} className="field" placeholder="What would you like to discuss?" {...register("message")} />}</Field>
      </div>
      <div className="sm:col-span-2">
        <ConsentBox id="consult-consent" error={errors.consent?.message} {...register("consent")}>
          I consent to Mortgage Connect Canada contacting me to arrange this consultation. {PRIVACY_NOTE}
        </ConsentBox>
      </div>
      {s.error && <div className="sm:col-span-2"><FormAlert message={s.error} /></div>}
      <div className="sm:col-span-2"><SubmitButton loading={s.loading}>Request Consultation</SubmitButton></div>
    </form>
  );
}
