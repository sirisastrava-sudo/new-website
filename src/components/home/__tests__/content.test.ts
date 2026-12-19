import { describe, expect, it } from "vitest";
import {
  BRAND_TAGLINE,
  CYCLE_FLOWS,
  CYCLE_FOOTER,
  HOME_SCENES,
  ROLE_CARDS,
  SERVICE_CARDS,
  TRANSFORM_NODES,
} from "../content";

describe("home page copy", () => {
  it("keeps all five scenes in the approved order with their fallback art", () => {
    expect(HOME_SCENES.map(({ id }) => id)).toEqual(["transform", "services", "roles", "cycle", "brand"]);
    expect(HOME_SCENES.map(({ image }) => image)).toEqual([
      "/home/01-transform.png",
      "/home/02-our-services.png",
      "/home/03-consultant-innovator-incubator.png",
      "/home/04-new-creation-cycle.png",
      "/home/05-sastrava-logo.png",
    ]);
  });

  it("preserves node labels, neutral tooltips, and service card copy", () => {
    expect(TRANSFORM_NODES.map(({ label }) => label)).toEqual(["LEARN", "CREATE", "BUILD", "MARKET"]);
    expect(TRANSFORM_NODES.map(({ detail }) => detail)).toEqual([
      "Digital learning and training.",
      "Content and media production.",
      "Software development.",
      "Digital marketing.",
    ]);
    expect(SERVICE_CARDS[0]?.items).toEqual(["Online Training", "Corporate Training", "Skill Development", "Certification Programs"]);
    expect(SERVICE_CARDS[1]?.items).toEqual(["Custom Software", "Web Applications", "Mobile Apps", "AI & Cyber Security"]);
    expect(SERVICE_CARDS[2]?.items).toEqual(["SEO, AEO, GEO", "Social Media Marketing", "Performance Marketing", "Brand Voice - Presence"]);
  });

  it("keeps the approved role, cycle, and brand copy", () => {
    expect(ROLE_CARDS.map(({ title }) => title)).toEqual(["BUSINESS CONSULTANT", "INNOVATOR", "INCUBATOR"]);
    expect(ROLE_CARDS[0]?.description).toBe("We analyze. We strategize. We help you make better decisions and achieve sustainable growth.");
    expect(CYCLE_FLOWS.map(({ label }) => label)).toEqual([
      "Identify Opportunities",
      "Build & Implement",
      "Turn Ideas into Reality",
    ]);
    expect(CYCLE_FOOTER).toBe("We don't just advise. We co-create, innovate and incubate for a better tomorrow.");
    expect(BRAND_TAGLINE).toBe("Applied Knowledge & Transformation");
  });
});
