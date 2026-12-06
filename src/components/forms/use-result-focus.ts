"use client";

import { useEffect, type RefObject } from "react";
import type { EnquiryState } from "@/lib/enquiry/constants";

/**
 * After the server answers, move focus to what changed: the first field with a
 * problem, the explanation of why nothing was sent, or the confirmation.
 * `container` must wrap both the form and the confirmation that replaces it.
 */
export function useResultFocus(state: EnquiryState, container: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (state.status === "idle") return;
    const root = container.current;
    const target =
      state.status === "invalid" && Object.keys(state.fieldErrors).length > 0
        ? root?.querySelector<HTMLElement>(
            '[aria-invalid="true"] input, input[aria-invalid="true"], select[aria-invalid="true"], textarea[aria-invalid="true"]',
          )
        : root?.querySelector<HTMLElement>("[data-form-problem], [data-form-sent]");
    target?.focus();
  }, [state, container]);
}
