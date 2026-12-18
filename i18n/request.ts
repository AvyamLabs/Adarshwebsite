import { getRequestConfig } from "next-intl/server";
import { mergeMessages, type MessageObject } from "@/lib/i18n/merge-messages";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !routing.locales.some((supportedLocale) => supportedLocale === locale)) {
    locale = routing.defaultLocale;
  }

  const [english, localized] = await Promise.all([
    import("@/messages/en.json"),
    locale === "en" ? import("@/messages/en.json") : import(`@/messages/${locale}.json`),
  ]);

  return {
    locale,
    messages: mergeMessages(english.default as MessageObject, localized.default as MessageObject),
  };
});
