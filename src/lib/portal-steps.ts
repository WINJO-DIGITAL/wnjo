/**
 * The customer portal shows a website's progress as four plain steps. Pure, so the mapping and the "what do I do
 * next" wording are tested.
 *
 *   Submitted  ->  Being made  ->  Ready to review  ->  Live
 *
 * Payment sits inside "Submitted" (it is the thing to do there), and a customer asking for changes goes back to
 * "Being made", then on to "Ready to review" again.
 */
import type { Route, Stage } from "./build-journey";

export const PORTAL_STEPS = [
  { id: "submitted", label: "Submitted" },
  { id: "making", label: "Being made" },
  { id: "review", label: "Ready to review" },
  { id: "live", label: "Live" },
] as const;

const STEP_OF: Partial<Record<Stage, number>> = {
  brief_received: 0,
  reviewing: 0,
  proposal: 0,
  awaiting_payment: 0,
  specification: 1,
  building: 1,
  changes: 1,
  preview: 2,
  // The customer has said yes and the website is about to go live.
  approval: 3,
};

/**
 * Which of the four steps a website is on (0 to 3), or 4 once it is live. A website that is on hold or closed keeps
 * the step it had reached, passed in as `lastOnPath`.
 */
export function portalStepIndex(stage: Stage, lastOnPath?: Stage | null): number {
  if (stage === "live") return PORTAL_STEPS.length;
  const direct = STEP_OF[stage];
  if (direct !== undefined) return direct;
  return (lastOnPath && STEP_OF[lastOnPath]) ?? 0;
}

export type NextStep = {
  title: string;
  body: string;
  /** True when the customer has something to do. Drives the emphasis, never the wording. */
  action: boolean;
  /** The label of the button that takes them to it, when there is one. */
  cta: string | null;
};

/** The one card at the top of a website: what happens next, and whether it is on the customer. */
export function nextStepFor(input: { stage: Stage; route: Route; proposalSent: boolean }): NextStep {
  const { stage, route, proposalSent } = input;
  if (proposalSent) {
    return { title: "Review your proposal", body: "Accepting doesn't charge you.", action: true, cta: "Review proposal" };
  }
  switch (stage) {
    case "awaiting_payment":
      return route === "proposal"
        ? { title: "Pay your deposit", body: "Then we start making your website.", action: true, cta: "Pay now" }
        : { title: "Complete your payment", body: "We emailed you a secure payment link. Check your inbox.", action: true, cta: null };
    case "preview":
      return { title: "Your website is ready to review", body: "Have a look, then tell us if you're happy with it.", action: true, cta: null };
    case "live":
      return { title: "Your website is live", body: "Thank you for choosing WINJO DIGITAL.", action: false, cta: null };
    case "on_hold":
      return { title: "On hold", body: "We'll be in touch.", action: false, cta: null };
    case "closed":
      return { title: "This brief is closed", body: "Get in touch if that's a surprise.", action: false, cta: null };
    case "changes":
      return { title: "We're making your changes", body: "We'll email you when it's ready to look at again.", action: false, cta: null };
    case "approval":
      return { title: "Approved, going live", body: "We'll let you know as soon as it's live.", action: false, cta: null };
    case "brief_received":
    case "reviewing":
    case "proposal":
      return { title: "We have your details", body: "Nothing needed from you.", action: false, cta: null };
    case "specification":
    case "building":
      return { title: "We're making your website", body: "We'll email you when it's ready to review.", action: false, cta: null };
  }
}

/** The plain status staff see on the Websites list, in the order a website moves through them. */
export const STAFF_STATUSES = ["New", "Waiting for payment", "To make", "With customer", "Changes asked for", "Customer happy", "Live", "On hold", "Closed"] as const;
export type StaffStatus = (typeof STAFF_STATUSES)[number];

export function staffStatus(stage: Stage): StaffStatus {
  switch (stage) {
    case "brief_received":
    case "reviewing":
    case "proposal":
      return "New";
    case "awaiting_payment":
      return "Waiting for payment";
    case "specification":
    case "building":
      return "To make";
    case "preview":
      return "With customer";
    case "changes":
      return "Changes asked for";
    case "approval":
      return "Customer happy";
    case "live":
      return "Live";
    case "on_hold":
      return "On hold";
    case "closed":
      return "Closed";
  }
}
