import { describe, expect, it } from "vite-plus/test";
import { resolveRouteSeo } from "./seo";

describe("resolveRouteSeo", () => {
  it("returns indexable marketing metadata for public routes", () => {
    const home = resolveRouteSeo("/");
    expect(home.canonicalPath).toBe("/");
    expect(home.robots).toContain("index, follow");
    expect(home.title).toContain("Katha Vaani");
    expect(home.description.length).toBeLessThanOrEqual(150);
    expect(home.socialDescription.length).toBeLessThanOrEqual(125);

    const privacy = resolveRouteSeo("/privacy");
    expect(privacy.canonicalPath).toBe("/privacy");
    expect(privacy.robots).toBe("index, follow");
    expect(privacy.title).toContain("Privacy Policy");
    expect(privacy.description.length).toBeLessThanOrEqual(150);
    expect(privacy.socialDescription.length).toBeLessThanOrEqual(125);

    const terms = resolveRouteSeo("/terms");
    expect(terms.canonicalPath).toBe("/terms");
    expect(terms.robots).toBe("index, follow");
    expect(terms.title).toContain("Terms of Use");
    expect(terms.description.length).toBeLessThanOrEqual(150);
    expect(terms.socialDescription.length).toBeLessThanOrEqual(125);
  });

  it("marks auth and workspace routes as noindex, nofollow", () => {
    for (const path of [
      "/sign-in",
      "/sign-in/factor-one",
      "/sign-up",
      "/ledger",
      "/dashboard",
      "/history",
      "/customers/cust-123",
      "/suppliers/sup-456",
      "/settings",
    ]) {
      const seo = resolveRouteSeo(path);
      expect(seo.robots).toBe("noindex, nofollow");
    }
  });
});
