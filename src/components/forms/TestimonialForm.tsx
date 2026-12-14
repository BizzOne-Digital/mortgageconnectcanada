"use client";
import { useForm, type FieldValues, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { testimonialSubmitSchema } from "@/lib/validation";
import { ConsentBox, Field, FormAlert, Honeypot, SubmitButton, SuccessPanel, useSubmit } from "./FormBits";

type In = z.input<typeof testimonialSubmitSchema>;

export function TestimonialForm() {
  const form = useForm<In>({ resolver: zodResolver(testimonialSubmitSchema), defaultValues: { startedAt: Date.now() } });
  const { register, formState: { errors } } = form;
  const s = useSubmit(form, "/api/testimonials");
  if (s.success)
    return <SuccessPanel title="Thank you for your feedback"><p>Your testimonial has been submitted for review and will appear once it is approved.</p></SuccessPanel>;
  return (
    <form onSubmit={s.submit} noValidate className="relative grid gap-4 sm:grid-cols-2">
      <Honeypot register={(form as unknown as UseFormReturn<FieldValues>).register} />
      <Field label="Your name" error={errors.clientName?.message} hint="Shown publicly, e.g. “Priya S.”">{(p) => <input {...p} className="field" autoComplete="name" {...register("clientName")} />}</Field>
      <Field label="Rating" optional error={errors.rating?.message}>
        {(p) => (
          <select {...p} className="field" {...register("rating", { setValueAs: (v) => (v === "" ? undefined : Number(v)) })}>
            <option value="">No rating</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
          </select>
        )}
      </Field>
      <div className="sm:col-span-2">
        <Field label="Your experience" error={errors.review?.message}>{(p) => <textarea {...p} rows={4} className="field" {...register("review")} />}</Field>
      </div>
      <div className="sm:col-span-2">
        <ConsentBox id="t-consent" error={errors.consent?.message} {...register("consent")}>I am a client of Mortgage Connect Canada and agree that this feedback may be published on the website with my name as entered.</ConsentBox>
      </div>
      {s.error && <div className="sm:col-span-2"><FormAlert message={s.error} /></div>}
      <div className="sm:col-span-2"><SubmitButton loading={s.loading}>Submit Feedback</SubmitButton></div>
    </form>
  );
}
