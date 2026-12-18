import { describe, expect, it } from "vitest";
import { mergeTextTranslations, translatedJson, translatedText } from "./content";

describe("database content translations", () => {
  const translations = {
    gu: { title: "શીર્ષક", empty: " ", content: { type: "doc" } },
    hi: { title: "शीर्षक" },
  };

  it("uses the requested language when its value is non-empty", () => {
    expect(translatedText(translations, "gu", "title", "Title")).toBe("શીર્ષક");
  });

  it("falls back to English when a translation is missing or blank", () => {
    expect(translatedText(translations, "hi", "empty", "English title")).toBe("English title");
    expect(translatedText(translations, "gu", "missing", "English title")).toBe("English title");
  });

  it("returns structured translations when present", () => {
    expect(translatedJson(translations, "gu", "content", { type: "empty" })).toEqual({
      type: "doc",
    });
  });

  it("saves submitted translations without removing other translated fields", () => {
    const formData = new FormData();
    formData.set("translation_gu_title", "શાળા");
    formData.set("translation_hi_title", "विद्यालय");

    expect(
      mergeTextTranslations(
        { gu: { bio: "જીવનચરિત્ર", title: "જૂનું" }, hi: { title: "पुराना" } },
        formData,
        ["title"],
      ),
    ).toEqual({
      gu: { bio: "જીવનચરિત્ર", title: "શાળા" },
      hi: { title: "विद्यालय" },
    });
  });

  it("removes a translation when its input is left blank", () => {
    const formData = new FormData();
    formData.set("translation_gu_title", " ");

    expect(mergeTextTranslations({ gu: { title: "જૂનું" } }, formData, ["title"])).toEqual({});
  });
});
