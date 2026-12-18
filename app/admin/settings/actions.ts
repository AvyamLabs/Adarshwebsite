"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminRole } from "@/lib/admin/auth";
import { mergeTextTranslations } from "@/lib/i18n/content";
import type { Json } from "@/types/database";

const settingsSchema = z.object({
  hero_image_url: z.union([z.literal(""), z.string().url().max(2000)]),
  about_banner_image_url: z.union([z.literal(""), z.string().url().max(2000)]),
  about_image_url: z.union([z.literal(""), z.string().url().max(2000)]),
  mission_image_url: z.union([z.literal(""), z.string().url().max(2000)]),
  vision_image_url: z.union([z.literal(""), z.string().url().max(2000)]),
  journey_poster_url: z.union([z.literal(""), z.string().url().max(2000)]),
  trust_name: z.string().trim().max(160),
  trust_quote: z.string().trim().max(3000),
  motto: z.string().trim().max(1000),
  vision: z.string().trim().max(3000),
  mission: z.string().trim().max(3000),
  journey_video_url: z.union([z.literal(""), z.string().url().max(2000)]),
});

const statsSchema = z.array(
  z.object({
    id: z.enum(["students", "teachers", "years", "results"]),
    value: z.number().int().nonnegative(),
    suffix: z.string().max(24),
  }),
);
const timelineSchema = z.array(
  z.object({
    id: z.string().min(1).max(80),
    date: z.string().max(80),
    title: z.string().min(1).max(200),
    description: z.string().max(2000),
  }),
);
const contactSchema = z.object({
  address: z.string().max(500).optional(),
  phone: z.string().max(100).optional(),
  email: z.string().max(254).optional(),
  office_hours: z.string().max(300).optional(),
  map_url: z.union([z.literal(""), z.string().url().max(2000)]).optional(),
});
const socialSchema = z.record(z.string().max(60), z.string().url().max(2000));

function parseJsonField<T>(formData: FormData, key: string, schema: z.ZodType<T>): T {
  const raw = formData.get(key);
  if (typeof raw !== "string" || raw.length > 50_000) {
    throw new Error(`The ${key} field is missing or too large.`);
  }
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error(`The ${key} field must contain valid JSON.`);
  }
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new Error(`The ${key} field has an invalid structure.`);
  return parsed.data;
}

export async function saveSiteSettingsAction(formData: FormData) {
  if (formData.getAll("media_uploading").includes("true")) {
    throw new Error("Wait for all image uploads to finish before saving.");
  }
  const parsed = settingsSchema.safeParse({
    hero_image_url: formData.get("hero_image_url") ?? "",
    about_banner_image_url: formData.get("about_banner_image_url") ?? "",
    about_image_url: formData.get("about_image_url") ?? "",
    mission_image_url: formData.get("mission_image_url") ?? "",
    vision_image_url: formData.get("vision_image_url") ?? "",
    journey_poster_url: formData.get("journey_poster_url") ?? "",
    trust_name: formData.get("trust_name") ?? "",
    trust_quote: formData.get("trust_quote") ?? "",
    motto: formData.get("motto"),
    vision: formData.get("vision"),
    mission: formData.get("mission"),
    journey_video_url: formData.get("journey_video_url") ?? "",
  });
  if (!parsed.success) throw new Error("Please review the site settings fields.");

  const stats = parseJsonField(formData, "stats", statsSchema);
  const timelineItems = parseJsonField(formData, "timeline_items", timelineSchema);
  const contactInfo = parseJsonField(formData, "contact_info", contactSchema);
  const socialLinks = parseJsonField(formData, "social_links", socialSchema);
  const { supabase } = await requireAdminRole(["admin"]);
  const { data: current, error: currentError } = await supabase
    .from("site_settings")
    .select("translations")
    .eq("id", true)
    .maybeSingle();
  if (currentError) {
    console.error("Could not load site settings translations.", currentError);
    throw new Error("Could not load site settings before saving.");
  }
  const { error } = await supabase.from("site_settings").upsert(
    {
      id: true,
      ...parsed.data,
      translations: mergeTextTranslations(current?.translations ?? {}, formData, [
        "motto",
        "vision",
        "mission",
        "trust_quote",
      ]),
      stats: stats as Json,
      timeline_items: timelineItems as Json,
      contact_info: contactInfo as Json,
      social_links: socialLinks as Json,
    },
    { onConflict: "id" },
  );
  if (error) {
    console.error("Could not save site settings.", error);
    throw new Error("Could not save site settings.");
  }

  for (const locale of ["en", "gu", "hi"]) revalidatePath(`/${locale}`);
  revalidatePath("/admin/settings");
}
