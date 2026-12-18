"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminRole } from "@/lib/admin/auth";
import { mergeTextTranslations } from "@/lib/i18n/content";
import type { Json } from "@/types/database";

const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(500),
  display_order: z.coerce.number().int().min(0).max(100000),
  is_active: z.enum(["true", "false"]),
});

export async function saveCategoryAction(formData: FormData) {
  const parsed = categorySchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    display_order: formData.get("display_order") ?? "0",
    is_active: formData.get("is_active") ?? "true",
  });
  if (!parsed.success) throw new Error("Please provide a valid category name and slug.");
  const { supabase } = await requireAdminRole(["admin"]);
  let existingTranslations: Json = {};
  if (parsed.data.id) {
    const { data: existing, error } = await supabase
      .from("categories")
      .select("translations")
      .eq("id", parsed.data.id)
      .maybeSingle();
    if (error || !existing) {
      console.error("Could not load category translations.", error);
      throw new Error("Could not load this category before saving.");
    }
    existingTranslations = existing.translations;
  }
  const { id, ...fields } = parsed.data;
  const category = {
    ...fields,
    translations: mergeTextTranslations(existingTranslations, formData, ["name", "description"]),
    is_active: fields.is_active === "true",
  };
  const result = id
    ? await supabase.from("categories").update(category).eq("id", id).select("id").maybeSingle()
    : await supabase.from("categories").insert(category).select("id").maybeSingle();
  if (result.error) {
    console.error("Could not save blog category.", result.error);
    throw new Error("Could not save this category. Check that the slug is unique.");
  }
  if (!result.data) throw new Error("This category could not be changed.");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/posts");
  for (const locale of ["en", "gu", "hi"]) revalidatePath(`/${locale}/blog`);
}

export async function deleteCategoryAction(formData: FormData) {
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) throw new Error("Invalid category.");
  const { supabase } = await requireAdminRole(["admin"]);
  const { data, error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id.data)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not delete blog category.", error);
    throw new Error("Could not delete this category.");
  }
  if (!data) throw new Error("This category no longer exists.");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/posts");
  for (const locale of ["en", "gu", "hi"]) revalidatePath(`/${locale}/blog`);
}
