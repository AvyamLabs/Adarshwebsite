import { describe, expect, it } from "vitest";
import { isSafeHttpUrl, optionalHttpUrlSchema, safeHttpUrl } from "./url";

describe("url helpers", () => {
  it("accepts http and https URLs", () => {
    expect(isSafeHttpUrl("https://example.com/path")).toBe(true);
    expect(isSafeHttpUrl("http://localhost:3000")).toBe(true);
    expect(safeHttpUrl("  https://example.com  ")).toBe("https://example.com");
  });

  it("rejects javascript, data, and invalid URLs", () => {
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHttpUrl("not-a-url")).toBe(false);
    expect(safeHttpUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeHttpUrl("")).toBeUndefined();
  });

  it("validates optionalHttpUrlSchema", () => {
    expect(optionalHttpUrlSchema.safeParse("").success).toBe(true);
    expect(optionalHttpUrlSchema.safeParse("https://example.com").success).toBe(true);
    expect(optionalHttpUrlSchema.safeParse("javascript:alert(1)").success).toBe(false);
  });
});
