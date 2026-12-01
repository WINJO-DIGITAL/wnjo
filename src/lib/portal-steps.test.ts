import { describe, expect, it } from "vitest";
import { nextStepFor, portalStepIndex, PORTAL_STEPS, staffStatus } from "./portal-steps";

describe("portalStepIndex", () => {
  it("groups the stages into four steps", () => {
    expect(PORTAL_STEPS.map((s) => s.label)).toEqual(["Submitted", "Being made", "Ready to review", "Live"]);
    expect(portalStepIndex("brief_received")).toBe(0);
    expect(portalStepIndex("proposal")).toBe(0);
    expect(portalStepIndex("awaiting_payment")).toBe(0);
    expect(portalStepIndex("specification")).toBe(1);
    expect(portalStepIndex("building")).toBe(1);
    expect(portalStepIndex("preview")).toBe(2);
    expect(portalStepIndex("approval")).toBe(3);
  });
  it("sends a customer who asked for changes back to being made", () => {
    expect(portalStepIndex("changes")).toBe(1);
  });
  it("is complete once live", () => {
    expect(portalStepIndex("live")).toBe(PORTAL_STEPS.length);
  });
  it("keeps the step reached when on hold or closed", () => {
    expect(portalStepIndex("on_hold", "building")).toBe(1);
    expect(portalStepIndex("closed")).toBe(0);
  });
});

describe("nextStepFor", () => {
  it("asks the customer to review a sent proposal", () => {
    const n = nextStepFor({ stage: "proposal", route: "proposal", proposalSent: true });
    expect(n.action).toBe(true);
    expect(n.cta).toBe("Review proposal");
  });
  it("asks for the deposit on a bespoke build awaiting payment", () => {
    expect(nextStepFor({ stage: "awaiting_payment", route: "proposal", proposalSent: false }).cta).toBe("Pay now");
  });
  it("asks the customer to review once the website is ready", () => {
    const n = nextStepFor({ stage: "preview", route: "package", proposalSent: false });
    expect(n.action).toBe(true);
    expect(n.title).toBe("Your website is ready to review");
  });
  it("needs nothing from the customer while it is being made", () => {
    expect(nextStepFor({ stage: "building", route: "package", proposalSent: false }).action).toBe(false);
    expect(nextStepFor({ stage: "specification", route: "package", proposalSent: false }).title).toBe("We're making your website");
  });
  it("says plainly what is happening before the website is made", () => {
    expect(nextStepFor({ stage: "reviewing", route: "package", proposalSent: false }).title).toBe("We have your details");
    expect(nextStepFor({ stage: "brief_received", route: "package", proposalSent: false }).title).toBe("We have your details");
  });
  it("tells the customer they are approved and going live", () => {
    expect(nextStepFor({ stage: "approval", route: "package", proposalSent: false }).title).toBe("Approved, going live");
    expect(nextStepFor({ stage: "live", route: "package", proposalSent: false }).title).toBe("Your website is live");
  });
  it("points a package payment at the emailed link", () => {
    expect(nextStepFor({ stage: "awaiting_payment", route: "package", proposalSent: false }).body).toContain("emailed you");
  });
});

describe("staffStatus", () => {
  it("names every stage in plain words, with the same stages grouped together", () => {
    expect(staffStatus("brief_received")).toBe("New");
    expect(staffStatus("specification")).toBe("To make");
    expect(staffStatus("building")).toBe("To make");
    expect(staffStatus("preview")).toBe("With customer");
    expect(staffStatus("changes")).toBe("Changes asked for");
    expect(staffStatus("approval")).toBe("Customer happy");
    expect(staffStatus("live")).toBe("Live");
  });
});
