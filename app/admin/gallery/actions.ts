"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminRole } from "@/lib/admin/auth";
import { mergeTextTranslations } from "@/lib/i18n/content";
import type { Json } from "@/types/database";

const mediaUrlSchema = z
  .string()
  .url()
  .refine((value) => /^https?:\/\//i.test(value));

const albumSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(2000),
  cover_url: z.union([z.literal(""), mediaUrlSchema.max(2000)]),
  is_published: z.enum(["true", "false"]),
  display_order: z.coerce.number().int().min(0).max(100000),
});

const imageSchema = z.object({
  id: z.string().uuid().optional(),
  album_id: z.string().uuid(),
  image_url: mediaUrlSchema.max(2000),
  alt_text: z.string().trim().max(300),
  display_order: z.coerce.number().int().min(0).max(100000),
});

export async function saveAlbumAction(formData: FormData) {
  if (formData.getAll("media_uploading").includes("true")) {
    throw new Error("Wait for the album cover upload to finish before saving.");
  }
  const parsed = albumSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    cover_url: formData.get("cover_url") ?? "",
    is_published: formData.get("is_published") ?? "false",
    display_order: formData.get("display_order") ?? "0",
  });
  if (!parsed.success) throw new Error("Please provide a valid gallery album.");
  const { supabase } = await requireAdminRole(["admin", "editor"]);
  let existingTranslations: Json = {};
  if (parsed.data.id) {
    const { data: existing, error } = await supabase
      .from("gallery_albums")
      .select("translations")
      .eq("id", parsed.data.id)
      .maybeSingle();
    if (error || !existing) {
      console.error("Could not load gallery album translations.", error);
      throw new Error("Could not load this album before saving.");
    }
    existingTranslations = existing.translations;
  }
  const { id, ...fields } = parsed.data;
  const album = {
    ...fields,
    translations: mergeTextTranslations(existingTranslations, formData, ["title", "description"]),
    cover_url: fields.cover_url || null,
    is_published: fields.is_published === "true",
  };
  const result = id
    ? await supabase.from("gallery_albums").update(album).eq("id", id).select("id").maybeSingle()
    : await supabase.from("gallery_albums").insert(album).select("id").maybeSingle();
  if (result.error) {
    console.error("Could not save gallery album.", result.error);
    throw new Error("Could not save this gallery album.");
  }
  if (!result.data) throw new Error("This gallery album could not be changed.");
  revalidateGalleryPages();
}

export async function deleteAlbumAction(formData: FormData) {
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) throw new Error("Invalid gallery album.");
  const { supabase } = await requireAdminRole(["admin", "editor"]);
  const { data, error } = await supabase
    .from("gallery_albums")
    .delete()
    .eq("id", id.data)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not delete gallery album.", error);
    throw new Error("Could not delete this gallery album.");
  }
  if (!data) throw new Error("This gallery album no longer exists or cannot be deleted.");
  revalidateGalleryPages();
}

export async function saveGalleryImageAction(formData: FormData) {
  if (formData.getAll("media_uploading").includes("true")) {
    throw new Error("Wait for the gallery image upload to finish before saving.");
  }
  const parsed = imageSchema.safeParse({
    id: formData.get("id") || undefined,
    album_id: formData.get("album_id"),
    image_url: formData.get("image_url"),
    alt_text: formData.get("alt_text") ?? "",
    display_order: formData.get("display_order") ?? "0",
  });
  if (!parsed.success) throw new Error("Please provide a valid gallery image.");
  const { supabase } = await requireAdminRole(["admin", "editor"]);
  let existingTranslations: Json = {};
  if (parsed.data.id) {
    const { data: existing, error } = await supabase
      .from("gallery_images")
      .select("translations")
      .eq("id", parsed.data.id)
      .maybeSingle();
    if (error || !existing) {
      console.error("Could not load gallery image translations.", error);
      throw new Error("Could not load this image before saving.");
    }
    existingTranslations = existing.translations;
  }
  const { id, ...image } = parsed.data;
  const imageWithTranslations = {
    ...image,
    translations: mergeTextTranslations(existingTranslations, formData, ["alt_text"]),
  };
  const result = id
    ? await supabase
        .from("gallery_images")
        .update(imageWithTranslations)
        .eq("id", id)
        .select("id")
        .maybeSingle()
    : await supabase
        .from("gallery_images")
        .insert(imageWithTranslations)
        .select("id")
        .maybeSingle();
  if (result.error) {
    console.error("Could not save gallery image.", result.error);
    throw new Error("Could not save this gallery image.");
  }
  if (!result.data) throw new Error("This gallery image could not be changed.");
  revalidateGalleryPages();
}

export async function deleteGalleryImageAction(formData: FormData) {
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) throw new Error("Invalid gallery image.");
  const { supabase } = await requireAdminRole(["admin", "editor"]);
  const { data, error } = await supabase
    .from("gallery_images")
    .delete()
    .eq("id", id.data)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not delete gallery image.", error);
    throw new Error("Could not delete this gallery image.");
  }
  if (!data) throw new Error("This gallery image no longer exists or cannot be deleted.");
  revalidateGalleryPages();
}

function revalidateGalleryPages() {
  revalidatePath("/admin/gallery");
  for (const locale of ["en", "gu", "hi"]) revalidatePath(`/${locale}/gallery`);
}
