import type { Json } from "@/types/database";

export type ContentLocale = "en" | "gu" | "hi";

function getTranslatedValue(
  translations: Json,
  locale: ContentLocale,
  field: string,
): Json | undefined {
  if (locale === "en" || translations === null || typeof translations !== "object") {
    return undefined;
  }
  if (Array.isArray(translations)) return undefined;

  const localized = translations[locale];
  if (localized === null || typeof localized !== "object" || Array.isArray(localized)) {
    return undefined;
  }

  return localized[field];
}

export function storedTextTranslation(
  translations: Json,
  locale: Exclude<ContentLocale, "en">,
  field: string,
): string {
  const value = getTranslatedValue(translations, locale, field);
  return typeof value === "string" ? value : "";
}

export function mergeTextTranslations(
  current: Json,
  formData: FormData,
  fields: readonly string[],
): Json {
  const updates: Record<string, Record<string, string>> = {};
  for (const locale of ["gu", "hi"] as const) {
    updates[locale] = {};
    for (const field of fields) {
      const value = formData.get(`translation_${locale}_${field}`);
      updates[locale][field] = typeof value === "string" ? value.trim() : "";
    }
  }
  return mergeTranslationValues(current, updates, fields);
}

export function mergeTranslationValues(
  current: Json,
  updates: {
    [locale: string]: { [field: string]: string | undefined } | undefined;
  },
  fields: readonly string[],
): Json {
  const translations: { [key: string]: Json | undefined } =
    current !== null && typeof current === "object" && !Array.isArray(current)
      ? { ...current }
      : {};

  for (const locale of ["gu", "hi"] as const) {
    const previous = translations[locale];
    const values: { [key: string]: Json | undefined } =
      previous !== null && typeof previous === "object" && !Array.isArray(previous)
        ? { ...previous }
        : {};

    for (const field of fields) {
      const value = updates[locale]?.[field];
      if (typeof value === "string" && value.trim()) values[field] = value.trim();
      else if (value !== undefined) delete values[field];
    }

    if (Object.keys(values).length) translations[locale] = values;
    else delete translations[locale];
  }

  return translations;
}

export function translatedText(
  translations: Json,
  locale: ContentLocale,
  field: string,
  fallback: string,
): string {
  const value = getTranslatedValue(translations, locale, field);
  return typeof value === "string" && value.trim() ? value : fallback;
}

export function translatedJson(
  translations: Json,
  locale: ContentLocale,
  field: string,
  fallback: Json,
): Json {
  return getTranslatedValue(translations, locale, field) ?? fallback;
}
