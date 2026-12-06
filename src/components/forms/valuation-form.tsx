"use client";

import { useActionState, useId, useRef } from "react";
import { submitEnquiry } from "@/lib/enquiry/actions";
import { LIMITS, initialEnquiryState } from "@/lib/enquiry/constants";
import { DeliveryNotice } from "./delivery-notice";
import { ChoiceField, FormProblem, FormSent, Honeypot, PrivacyNote, SubmitButton, TextArea, TextField } from "./fields";
import { useResultFocus } from "./use-result-focus";

export function ValuationForm({
  defaultService,
  deliveryReady,
  teamEmail,
}: {
  defaultService: "sales" | "lettings" | null;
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
        <FormSent reference={state.reference} email={state.email} title="Thank you, your valuation request has been sent" />
      </div>
    );
  }

  const values = state.status === "idle" ? {} : state.values;
  const errors = state.status === "idle" ? {} : state.fieldErrors;

  return (
    <div ref={container} className="space-y-6">
      {deliveryReady ? null : <DeliveryNotice email={teamEmail} />}
      <form action={formAction} className="relative space-y-6">
        <input type="hidden" name="kind" value="valuation" />
        <Honeypot />
        <FormProblem state={state} />
        <ChoiceField
          name="service"
          legend="I would like a valuation for"
          defaultValue={values.service ?? defaultService ?? undefined}
          error={errors.service}
          options={[
            { value: "sales", label: "Selling" },
            { value: "lettings", label: "Letting" },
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
        <div className="grid gap-6 sm:grid-cols-[1fr_11rem]">
          <TextField
            id={`${id}-address`}
            name="address"
            label="Property address"
            autoComplete="street-address"
            maxLength={LIMITS.address}
            defaultValue={values.address}
            error={errors.address}
            hint="House number, street and town"
          />
          <TextField
            id={`${id}-postcode`}
            name="postcode"
            label="Postcode"
            autoComplete="postal-code"
            maxLength={LIMITS.postcode}
            defaultValue={values.postcode}
            error={errors.postcode}
          />
        </div>
        <TextArea
          id={`${id}-message`}
          name="message"
          label="Anything else we should know"
          required={false}
          rows={4}
          maxLength={LIMITS.message}
          defaultValue={values.message}
          error={errors.message}
          placeholder="For example, the type of property and days or times that suit you"
        />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <SubmitButton>Request a valuation</SubmitButton>
          <PrivacyNote className="max-w-xs" />
        </div>
      </form>
    </div>
  );
}
