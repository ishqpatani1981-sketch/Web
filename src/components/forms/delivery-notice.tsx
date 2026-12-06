import { contact } from "@/lib/site";

/**
 * Shown above a form when no delivery channel is configured (see docs/ENQUIRIES.md),
 * so visitors know before they type that the form can't send yet.
 */
export function DeliveryNotice({ email }: { email: string }) {
  return (
    <div className="rounded-[4px] border border-line-strong bg-sand/60 px-5 py-4 text-[0.875rem] leading-relaxed text-ink-soft">
      <strong className="font-semibold text-ink">Online enquiries aren&rsquo;t switched on yet.</strong> Messages sent with this form
      won&rsquo;t reach the team until they are. Please call{" "}
      <a href={contact.phoneHref} className="font-semibold text-plum-700 underline decoration-plum-300 underline-offset-4">
        {contact.phone}
      </a>{" "}
      or email{" "}
      <a href={`mailto:${email}`} className="font-semibold text-plum-700 underline decoration-plum-300 underline-offset-4">
        {email}
      </a>
      .
    </div>
  );
}
