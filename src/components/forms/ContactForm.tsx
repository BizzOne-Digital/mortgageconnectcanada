"use client";
import { useForm, type FieldValues, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { contactSchema } from "@/lib/validation";
import { ConsentBox, Field, FormAlert, Honeypot, PRIVACY_NOTE, ServiceSelect, SubmitButton, SuccessPanel, useSubmit } from "./FormBits";

type In = z.input<typeof contactSchema>;

export function ContactForm({ service = "" }: { service?: string }) {
  const form = useForm<In>({ resolver: zodResolver(contactSchema), defaultValues: { mortgageService: service as In["mortgageService"], preferredContactMethod: "Either", startedAt: Date.now() } });
  const { register, formState: { errors } } = form;
  const s = useSubmit(form, "/api/inquiries", { type: "contact" });
  if (s.success)
    return (
      <SuccessPanel title="Thank you — your message was received">
        <p>We&apos;ll be in touch soon using your preferred contact method. Submitting an inquiry is not a mortgage application or approval.</p>
        <button className="btn btn-outline-dark mt-6" onClick={() => { s.reset(); form.setValue("startedAt", Date.now()); }}>Send another message</button>
      </SuccessPanel>
    );
  return (
    <form onSubmit={s.submit} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <Honeypot register={(form as unknown as UseFormReturn<FieldValues>).register} />
      <Field label="Full name" error={errors.fullName?.message}>{(p) => <input {...p} className="field" autoComplete="name" {...register("fullName")} />}</Field>
      <Field label="Email address" error={errors.email?.message}>{(p) => <input {...p} type="email" className="field" autoComplete="email" {...register("email")} />}</Field>
      <Field label="Phone number" error={errors.phone?.message}>{(p) => <input {...p} type="tel" className="field" autoComplete="tel" {...register("phone")} />}</Field>
      <Field label="Preferred contact method" error={errors.preferredContactMethod?.message}>
        {(p) => (
          <select {...p} className="field" {...register("preferredContactMethod")}>
            <option>Either</option><option>Phone</option><option>Email</option>
          </select>
        )}
      </Field>
      <div className="sm:col-span-2">
        <Field label="Mortgage service required" error={errors.mortgageService?.message}>{(p) => <ServiceSelect {...p} {...register("mortgageService")} />}</Field>
      </div>
      <Field label="Property purchase price" optional error={errors.estimatedPropertyPrice?.message}>{(p) => <input {...p} inputMode="numeric" placeholder="e.g. 750,000" className="field" {...register("estimatedPropertyPrice")} />}</Field>
      <Field label="Estimated down payment" optional error={errors.estimatedDownPayment?.message}>{(p) => <input {...p} inputMode="numeric" placeholder="e.g. 75,000" className="field" {...register("estimatedDownPayment")} />}</Field>
      <div className="sm:col-span-2">
        <Field label="Preferred contact time" optional error={errors.preferredContactTime?.message}>{(p) => <input {...p} className="field" placeholder="e.g. Weekday evenings" {...register("preferredContactTime")} />}</Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Additional message" optional error={errors.message?.message}>{(p) => <textarea {...p} rows={4} className="field" {...register("message")} />}</Field>
      </div>
      <div className="sm:col-span-2">
        <ConsentBox id="contact-consent" error={errors.consent?.message} {...register("consent")}>
          I consent to Mortgage Connect Canada collecting and using this information to respond to my inquiry, as described in the Privacy Policy. {PRIVACY_NOTE}
        </ConsentBox>
      </div>
      {s.error && <div className="sm:col-span-2"><FormAlert message={s.error} /></div>}
      <div className="sm:col-span-2"><SubmitButton loading={s.loading}>Send My Inquiry</SubmitButton></div>
    </form>
  );
}
