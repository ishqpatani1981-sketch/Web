"use client";

import { useActionState, useId, useRef } from "react";
import { submitEnquiry } from "@/lib/enquiry/actions";
import { DEPARTMENTS, DEPARTMENT_LABELS, LIMITS, initialEnquiryState, type Department } from "@/lib/enquiry/constants";
import { DeliveryNotice } from "./delivery-notice";
import { FormProblem, FormSent, Honeypot, PrivacyNote, SelectField, SubmitButton, TextArea, TextField } from "./fields";
import { useResultFocus } from "./use-result-focus";

export function ContactForm({
  defaultDepartment,
  deliveryReady,
  teamEmail,
}: {
  defaultDepartment: Department | null;
  deliveryReady: boolean;
  teamEmail: string;
}) {
  const [state, formAction] = useActionState(submitEnquiry, initialEnquiryState);
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  useResultFocus(state, container);

  if (state.status === "sent") {
    return (
      <div ref={container}>
        <FormSent reference={state.reference} email={state.email} title="Thank you, your message has been sent" />
      </div>
    );
  }

  const values = state.status === "idle" ? {} : state.values;
  const errors = state.status === "idle" ? {} : state.fieldErrors;

  return (
    <div ref={container} className="space-y-6">
      {deliveryReady ? null : <DeliveryNotice email={teamEmail} />}
      <form action={formAction} className="relative space-y-6">
        <input type="hidden" name="kind" value="contact" />
        <Honeypot />
        <FormProblem state={state} />
        <SelectField
          id={`${id}-department`}
          name="department"
          label="Who would you like to contact?"
          placeholder="Choose a team"
          defaultValue={values.department ?? defaultDepartment ?? ""}
          error={errors.department}
          options={DEPARTMENTS.map((d) => ({ value: d, label: DEPARTMENT_LABELS[d] }))}
        />
        <TextField id={`${id}-name`} name="name" label="Full name" autoComplete="name" maxLength={LIMITS.name} defaultValue={values.name} error={errors.name} />
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField
            id={`${id}-email`}
            name="email"
            type="email"
            label="Email"
            autoComplete="email"
            inputMode="email"
            maxLength={LIMITS.email}
            defaultValue={values.email}
            error={errors.email}
          />
          <TextField
            id={`${id}-phone`}
            name="phone"
            type="tel"
            label="Phone"
            autoComplete="tel"
            inputMode="tel"
            maxLength={LIMITS.phone}
            defaultValue={values.phone}
            error={errors.phone}
          />
        </div>
        <TextArea
          id={`${id}-message`}
          name="message"
          label="Message"
          rows={6}
          minLength={10}
          maxLength={LIMITS.message}
          defaultValue={values.message}
          error={errors.message}
          placeholder="How can we help?"
        />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <SubmitButton>Send message</SubmitButton>
          <PrivacyNote className="max-w-xs" />
        </div>
      </form>
    </div>
  );
}
