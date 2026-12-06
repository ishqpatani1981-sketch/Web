"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import { submitEnquiry } from "@/lib/enquiry/actions";
import { LIMITS, initialEnquiryState } from "@/lib/enquiry/schema";
import { DeliveryNotice } from "./delivery-notice";
import { ChoiceField, FormProblem, FormSent, Honeypot, PrivacyNote, SubmitButton, TextArea, TextField } from "./fields";

export function PropertyEnquiryForm({
  slug,
  defaultRequest,
  deliveryReady,
  teamEmail,
}: {
  slug: string;
  defaultRequest: "viewing" | "question";
  deliveryReady: boolean;
  teamEmail: string;
}) {
  const [state, formAction] = useActionState(submitEnquiry, initialEnquiryState);
  const id = useId();
  const form = useRef<HTMLFormElement>(null);

  // After a response, move focus to what changed: the first problem field, the message, or the confirmation.
  useEffect(() => {
    if (state.status === "idle") return;
    const root = form.current?.parentElement;
    const target =
      state.status === "invalid" && Object.keys(state.fieldErrors).length > 0
        ? root?.querySelector<HTMLElement>('[aria-invalid="true"] input, input[aria-invalid="true"], textarea[aria-invalid="true"]')
        : root?.querySelector<HTMLElement>("[data-form-problem], [data-form-sent]");
    target?.focus();
  }, [state]);

  if (state.status === "sent") {
    return (
      <div>
        <FormSent reference={state.reference} email={state.email} />
      </div>
    );
  }

  const values = state.status === "idle" ? {} : state.values;
  const errors = state.status === "idle" ? {} : state.fieldErrors;

  return (
    <div className="space-y-6">
      {deliveryReady ? null : <DeliveryNotice email={teamEmail} />}
      <form ref={form} action={formAction} className="relative space-y-6" noValidate={false}>
        <input type="hidden" name="kind" value="property" />
        <input type="hidden" name="propertySlug" value={slug} />
        <Honeypot />
        <FormProblem state={state} />
        <ChoiceField
          name="request"
          legend="I would like to"
          defaultValue={values.request ?? defaultRequest}
          error={errors.request}
          options={[
            { value: "viewing", label: "Arrange a viewing" },
            { value: "question", label: "Ask a question" },
          ]}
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
          required={false}
          rows={4}
          maxLength={LIMITS.message}
          defaultValue={values.message}
          error={errors.message}
          placeholder="For example, days and times that suit you for a viewing"
        />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <SubmitButton>Send enquiry</SubmitButton>
          <PrivacyNote className="max-w-xs" />
        </div>
      </form>
    </div>
  );
}
