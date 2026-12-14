"use client";
import { useForm, type FieldValues, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { quoteSchema } from "@/lib/validation";
import { ConsentBox, Field, FormAlert, Honeypot, PRIVACY_NOTE, ServiceSelect, SubmitButton, SuccessPanel, useSubmit } from "./FormBits";

type In = z.input<typeof quoteSchema>;

export function QuoteForm({ service = "", onDone }: { service?: string; onDone?: () => void }) {
  const form = useForm<In>({ resolver: zodResolver(quoteSchema), defaultValues: { mortgageService: service as In["mortgageService"], startedAt: Date.now() } });
  const { register, formState: { errors } } = form;
  const s = useSubmit(form, "/api/inquiries", { type: "quote" });
  if (s.success)
    return (
      <SuccessPanel title="Thank you — your quote request was received">
        <p>We&apos;ll review your details and contact you soon to discuss your options. A quote request is not a mortgage application or approval.</p>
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
      <div className="sm:col-span-2">
        <Field label="Estimated mortgage amount" optional error={errors.estimatedMortgageAmount?.message}>{(p) => <input {...p} inputMode="numeric" placeholder="e.g. 450,000" className="field" {...register("estimatedMortgageAmount")} />}</Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Message" optional error={errors.message?.message}>{(p) => <textarea {...p} rows={3} className="field" placeholder="Tell us a little about your goals and timeline" {...register("message")} />}</Field>
      </div>
      <div className="sm:col-span-2">
        <ConsentBox id="quote-consent" error={errors.consent?.message} {...register("consent")}>
          I consent to Mortgage Connect Canada contacting me about this request. {PRIVACY_NOTE}
        </ConsentBox>
      </div>
      {s.error && <div className="sm:col-span-2"><FormAlert message={s.error} /></div>}
      <div className="sm:col-span-2"><SubmitButton loading={s.loading}>Request My Quote</SubmitButton></div>
    </form>
  );
}
