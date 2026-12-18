import { describe, expect, it } from "vitest";
import { mergeMessages } from "./merge-messages";

describe("mergeMessages", () => {
  it("uses English values for missing nested translations", () => {
    expect(
      mergeMessages({ layout: { home: "Home", about: "About" } }, { layout: { home: "ઘર" } }),
    ).toEqual({ layout: { home: "ઘર", about: "About" } });
  });

  it("uses English when a translation is blank", () => {
    expect(mergeMessages({ title: "School" }, { title: "  " })).toEqual({
      title: "School",
    });
  });
});
