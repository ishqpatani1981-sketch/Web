"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { HONEYPOT_FIELD, type EnquiryState } from "@/lib/enquiry/constants";

type Common = {
  id: string;
  name: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
};

function describedBy(id: string, error?: string, hint?: ReactNode) {
  return [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
}

function Label({ id, label, required }: { id: string; label: string; required?: boolean }) {
  return (
    <label htmlFor={id} className="field-label">
      {label}
      {required ? null : <span className="ml-1.5 font-normal tracking-normal normal-case text-ink-faint">(optional)</span>}
    </label>
  );
}

function Messages({ id, error, hint }: { id: string; error?: string; hint?: ReactNode }) {
  return (
    <>
      {hint ? (
        <p id={`${id}-hint`} className="mt-2 text-[0.8125rem] text-ink-faint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-[0.8125rem] font-medium text-[#b42318]">
          {error}
        </p>
      ) : null}
    </>
  );
}

export function TextField({
  id,
  name,
  label,
  error,
  hint,
  required = true,
  className,
  type = "text",
  autoComplete,
  inputMode,
  maxLength,
  defaultValue,
  placeholder,
}: Common & {
  type?: "text" | "email" | "tel";
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel" | "numeric";
  maxLength?: number;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <div className={className}>
      <Label id={id} label={label} required={required} />
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className="field-input"
      />
      <Messages id={id} error={error} hint={hint} />
    </div>
  );
}

export function TextArea({
  id,
  name,
  label,
  error,
  hint,
  required = true,
  className,
  rows = 4,
  maxLength,
  minLength,
  defaultValue,
  placeholder,
}: Common & { rows?: number; maxLength?: number; minLength?: number; defaultValue?: string; placeholder?: string }) {
  return (
    <div className={className}>
      <Label id={id} label={label} required={required} />
      <textarea
        id={id}
        name={name}
        rows={rows}
        required={required}
        maxLength={maxLength}
        minLength={minLength}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className="field-input resize-y"
      />
      <Messages id={id} error={error} hint={hint} />
    </div>
  );
}

export function SelectField({
  id,
  name,
  label,
  error,
  hint,
  required = true,
  className,
  options,
  defaultValue,
  placeholder,
}: Common & { options: ReadonlyArray<{ value: string; label: string }>; defaultValue?: string; placeholder?: string }) {
  return (
    <div className={className}>
      <Label id={id} label={label} required={required} />
      {/*
        Keyed on the default so a new default (e.g. echoed back after a failed send)
        remounts the select. React does not update a mounted select's default option,
        and the automatic form reset after an action would otherwise restore the old one.
      */}
      <select
        key={defaultValue ?? ""}
        id={id}
        name={name}
        required={required}
        defaultValue={defaultValue ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className="field-input"
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Messages id={id} error={error} hint={hint} />
    </div>
  );
}

/** Choice between a few options, shown as large tappable pills. */
export function ChoiceField({
  name,
  legend,
  options,
  defaultValue,
  error,
  className,
}: {
  name: string;
  legend: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  defaultValue?: string;
  error?: string;
  className?: string;
}) {
  return (
    <fieldset className={className} aria-invalid={error ? true : undefined}>
      <legend className="field-label">{legend}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((o) => (
          <label key={o.value} className="relative cursor-pointer">
            <input type="radio" name={name} value={o.value} defaultChecked={defaultValue === o.value} required className="peer sr-only" />
            <span className="block rounded-full border border-line-strong px-5 py-2.5 text-[0.875rem] text-ink-soft transition-colors peer-checked:border-plum-700 peer-checked:bg-plum-700 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-plum-600 hover:border-plum-400">
              {o.label}
            </span>
          </label>
        ))}
      </div>
      {error ? <p className="mt-2 text-[0.8125rem] font-medium text-[#b42318]">{error}</p> : null}
    </fieldset>
  );
}

/** Hidden from people (and from assistive technology); automated form fillers tend to complete it. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
      <label>
        Leave this field empty
        <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

export function SubmitButton({ children, className }: { children: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={buttonClasses({ size: "lg", className })}>
      {pending ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" strokeWidth={2} /> : null}
      <span>{pending ? "Sending…" : children}</span>
    </button>
  );
}

/** Outcome of a submission that was not sent: what happened, in plain words, and what to do instead. */
export function FormProblem({ state }: { state: EnquiryState }) {
  if (state.status === "idle" || state.status === "sent") return null;
  const invalid = state.status === "invalid";
  return (
    <div
      role="alert"
      tabIndex={-1}
      data-form-problem=""
      className={cn(
        "rounded-[4px] border px-5 py-4 text-[0.9375rem] leading-relaxed focus:outline-none",
        invalid ? "border-[#f1c9c4] bg-[#fdf3f2] text-[#8a1c12]" : "border-plum-200 bg-plum-50 text-plum-900",
      )}
    >
      {state.message}
    </div>
  );
}

export function PrivacyNote({ className }: { className?: string }) {
  return (
    <p className={cn("text-[0.8125rem] leading-relaxed text-ink-faint", className)}>
      We use your details only to respond to your enquiry. See our{" "}
      <Link href="/privacy" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
        privacy notice
      </Link>
      .
    </p>
  );
}

/** Shown in place of a form once the team's inbox (or CRM) has accepted the message. */
export function FormSent({ reference, email, title = "Thank you, your enquiry has been sent" }: { reference: string; email: string; title?: string }) {
  return (
    <div role="status" tabIndex={-1} data-form-sent="" className="rounded-[4px] border border-plum-200 bg-plum-50 px-6 py-8 focus:outline-none sm:px-8">
      <p className="font-display text-[1.75rem] leading-tight text-plum-900">{title}</p>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
        It has reached the Major Estates team. Your reference is <strong className="tabular font-semibold text-ink">{reference}</strong>, and
        any reply will go to {email}.
      </p>
    </div>
  );
}
