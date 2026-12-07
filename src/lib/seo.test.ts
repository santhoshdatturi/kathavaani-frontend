import { describe, expect, it } from "vite-plus/test";
import { resolveRouteSeo } from "./seo";

describe("resolveRouteSeo", () => {
  it("returns indexable marketing metadata for the root route", () => {
    const seo = resolveRouteSeo("/");
    expect(seo.canonicalPath).toBe("/");
    expect(seo.robots).toContain("index, follow");
    expect(seo.title).toContain("Katha Vaani");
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
