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

const noticeSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(200),
  date: z.string().date(),
  file_url: z.union([z.literal(""), mediaUrlSchema.max(2000)]),
  is_pinned: z.enum(["true", "false"]),
  is_published: z.enum(["true", "false"]),
});

export async function saveNoticeAction(formData: FormData) {
  if (formData.getAll("media_uploading").includes("true")) {
    throw new Error("Wait for the PDF upload to finish before saving.");
  }
  const parsed = noticeSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    date: formData.get("date"),
    file_url: formData.get("file_url") ?? "",
    is_pinned: formData.get("is_pinned") ?? "false",
    is_published: formData.get("is_published") ?? "false",
  });
  if (!parsed.success) throw new Error("Please provide a valid title, date, and file URL.");

  const { supabase } = await requireAdminRole(["admin", "principal", "editor"]);
  let existingTranslations: Json = {};
  if (parsed.data.id) {
    const { data: existing, error } = await supabase
      .from("notices")
      .select("translations")
      .eq("id", parsed.data.id)
      .maybeSingle();
    if (error || !existing) {
      console.error("Could not load notice translations.", error);
      throw new Error("Could not load this notice before saving.");
    }
    existingTranslations = existing.translations;
  }
  const { id, ...fields } = parsed.data;
  const notice = {
    ...fields,
    translations: mergeTextTranslations(existingTranslations, formData, ["title"]),
    file_url: fields.file_url || null,
    is_pinned: fields.is_pinned === "true",
    is_published: fields.is_published === "true",
  };
  const result = id
    ? await supabase.from("notices").update(notice).eq("id", id).select("id").maybeSingle()
    : await supabase.from("notices").insert(notice).select("id").maybeSingle();

  if (result.error) {
    console.error("Could not save the notice.", result.error);
    throw new Error("Could not save this notice.");
  }
  if (!result.data) throw new Error("This notice could not be changed.");
  revalidateNoticePages();
}

export async function deleteNoticeAction(formData: FormData) {
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) throw new Error("Invalid notice record.");
  const { supabase } = await requireAdminRole(["admin", "principal", "editor"]);
  const { data, error } = await supabase
    .from("notices")
    .delete()
    .eq("id", id.data)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not delete the notice.", error);
    throw new Error("Could not delete this notice.");
  }
  if (!data) throw new Error("This notice no longer exists or cannot be deleted.");
  revalidateNoticePages();
}

function revalidateNoticePages() {
  revalidatePath("/admin/notices");
  for (const locale of ["en", "gu", "hi"]) revalidatePath(`/${locale}/notices`);
}
