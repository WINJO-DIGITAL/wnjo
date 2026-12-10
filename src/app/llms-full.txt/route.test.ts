import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("llms-full.txt", () => {
  it("gives the full picture: location, prices, local pages, questions and contact", async () => {
    const text = await (await GET()).text();
    expect(text).toContain("Thornton-Cleveleys, Blackpool, Lancashire");
    expect(text).toContain("Moss Sirisom");
    expect(text).toContain("£99 a month");
    expect(text).toContain("/web-design-blackpool");
    expect(text).toContain("/web-design-fylde-coast");
    expect(text).toContain("### How much does a website cost in Blackpool?");
    expect(text).toContain("https://www.instagram.com/winjodigital/");
  });

  it("does not print a web address for a project whose domain is not live", async () => {
    const text = await (await GET()).text();
    expect(text).not.toContain("boonma.vercel.app");
    expect(text).not.toContain("duratek.vercel.app");
  });
});
