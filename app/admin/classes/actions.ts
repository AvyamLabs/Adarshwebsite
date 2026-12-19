"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminRole } from "@/lib/admin/auth";
import { mergeTextTranslations } from "@/lib/i18n/content";
import { optionalHttpUrlSchema } from "@/lib/url";
import type { Json } from "@/types/database";

const classSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  kind: z.enum(["division", "grade"]),
  parent_id: z.union([z.literal(""), z.string().uuid()]),
  grade_level: z.coerce.number().int().min(1).max(12).optional(),
  description: z.string().trim().max(1000),
  display_order: z.coerce.number().int().min(0).max(100000),
  is_active: z.enum(["true", "false"]),
});

const streamSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  parent_kind: z.enum(["class", "stream"]),
  parent_id: z.string().uuid(),
  display_order: z.coerce.number().int().min(0).max(100000),
  is_active: z.enum(["true", "false"]),
});

const subjectSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  parent_kind: z.enum(["class", "stream", "subject"]),
  parent_id: z.string().uuid(),
  syllabus_url: optionalHttpUrlSchema,
  display_order: z.coerce.number().int().min(0).max(100000),
  is_active: z.enum(["true", "false"]),
});

function refreshClasses() {
  revalidatePath("/admin/classes");
  for (const locale of ["en", "gu", "hi"]) revalidatePath(`/${locale}/classes`);
}

export async function saveClassAction(formData: FormData) {
  const parsed = classSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    kind: formData.get("kind"),
    parent_id: formData.get("parent_id") ?? "",
    grade_level: formData.get("grade_level") || undefined,
    description: formData.get("description") ?? "",
    display_order: formData.get("display_order") ?? "0",
    is_active: formData.get("is_active") ?? "true",
  });
  if (
    !parsed.success ||
    (parsed.data.kind === "grade" && (!parsed.data.parent_id || !parsed.data.grade_level)) ||
    (parsed.data.kind === "division" && (parsed.data.parent_id || parsed.data.grade_level))
  ) {
    throw new Error("Provide valid division or grade details.");
  }

  const { supabase } = await requireAdminRole(["admin"]);
  const { id, ...fields } = parsed.data;
  let existingTranslations: Json = {};
  if (id) {
    const { data: existing, error } = await supabase
      .from("classes")
      .select("translations")
      .eq("id", id)
      .maybeSingle();
    if (error || !existing) {
      console.error("Could not load class translations.", error);
      throw new Error("Could not load this class before saving.");
    }
    existingTranslations = existing.translations;
  }
  if (fields.kind === "grade") {
    const { data: parent, error: parentError } = await supabase
      .from("classes")
      .select("kind")
      .eq("id", fields.parent_id)
      .maybeSingle();
    if (parentError) {
      console.error("Could not verify the grade's parent division.", parentError);
      throw new Error("Could not verify the grade's parent division.");
    }
    if (parent?.kind !== "division") throw new Error("A grade must belong to a division.");
  }
  const row = {
    name: fields.name,
    kind: fields.kind,
    parent_id: fields.kind === "grade" ? fields.parent_id : null,
    grade_level: fields.kind === "grade" ? (fields.grade_level ?? null) : null,
    description: fields.description,
    translations: mergeTextTranslations(existingTranslations, formData, ["name", "description"]),
    display_order: fields.display_order,
    is_active: fields.is_active === "true",
  };
  const result = id
    ? await supabase.from("classes").update(row).eq("id", id).select("id").maybeSingle()
    : await supabase.from("classes").insert(row).select("id").maybeSingle();
  if (result.error) {
    console.error("Could not save class node.", result.error);
    throw new Error("Could not save the class node.");
  }
  if (!result.data) throw new Error("This class node could not be changed.");
  refreshClasses();
}

export async function deleteClassAction(formData: FormData) {
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) throw new Error("Invalid class node.");
  const { supabase } = await requireAdminRole(["admin"]);
  const { data, error } = await supabase
    .from("classes")
    .delete()
    .eq("id", id.data)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not delete class node.", error);
    throw new Error("Could not delete this class. Remove its children first.");
  }
  if (!data) throw new Error("This class node no longer exists.");
  refreshClasses();
}

export async function saveStreamAction(formData: FormData) {
  const parsed = streamSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    parent_kind: formData.get("parent_kind"),
    parent_id: formData.get("parent_id"),
    display_order: formData.get("display_order") ?? "0",
    is_active: formData.get("is_active") ?? "true",
  });
  if (!parsed.success) throw new Error("Provide valid stream details.");
  const { supabase } = await requireAdminRole(["admin"]);
  const { id, ...fields } = parsed.data;
  let existingTranslations: Json = {};
  if (id) {
    const { data: existing, error } = await supabase
      .from("streams")
      .select("translations")
      .eq("id", id)
      .maybeSingle();
    if (error || !existing) {
      console.error("Could not load stream translations.", error);
      throw new Error("Could not load this stream before saving.");
    }
    existingTranslations = existing.translations;
  }
  if (id && fields.parent_kind === "stream") {
    const { data: streamRows, error: streamError } = await supabase
      .from("streams")
      .select("id, parent_id");
    if (streamError) {
      console.error("Could not verify the stream hierarchy.", streamError);
      throw new Error("Could not verify the stream hierarchy.");
    }
    const parents = new Map((streamRows ?? []).map((row) => [row.id, row.parent_id]));
    let parentId: string | null = fields.parent_id;
    const visited = new Set<string>();
    while (parentId) {
      if (parentId === id || visited.has(parentId)) {
        throw new Error("A stream cannot be nested under itself or its descendants.");
      }
      visited.add(parentId);
      parentId = parents.get(parentId) ?? null;
    }
  }
  const stream = {
    name: fields.name,
    translations: mergeTextTranslations(existingTranslations, formData, ["name"]),
    class_id: fields.parent_kind === "class" ? fields.parent_id : null,
    parent_id: fields.parent_kind === "stream" ? fields.parent_id : null,
    display_order: fields.display_order,
    is_active: fields.is_active === "true",
  };
  const result = id
    ? await supabase.from("streams").update(stream).eq("id", id).select("id").maybeSingle()
    : await supabase.from("streams").insert(stream).select("id").maybeSingle();
  if (result.error) {
    console.error("Could not save stream node.", result.error);
    throw new Error("Could not save the stream node.");
  }
  if (!result.data) throw new Error("This stream node could not be changed.");
  refreshClasses();
}

export async function deleteStreamAction(formData: FormData) {
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) throw new Error("Invalid stream node.");
  const { supabase } = await requireAdminRole(["admin"]);
  const { data, error } = await supabase
    .from("streams")
    .delete()
    .eq("id", id.data)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not delete stream node.", error);
    throw new Error("Could not delete this stream. Remove its children first.");
  }
  if (!data) throw new Error("This stream node no longer exists.");
  refreshClasses();
}

export async function saveSubjectAction(formData: FormData) {
  const parsed = subjectSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    parent_kind: formData.get("parent_kind"),
    parent_id: formData.get("parent_id"),
    syllabus_url: formData.get("syllabus_url") ?? "",
    display_order: formData.get("display_order") ?? "0",
    is_active: formData.get("is_active") ?? "true",
  });
  if (!parsed.success) throw new Error("Provide valid subject details.");
  const { supabase } = await requireAdminRole(["admin"]);
  const { id, ...fields } = parsed.data;
  let existingTranslations: Json = {};
  if (id) {
    const { data: existing, error } = await supabase
      .from("subjects")
      .select("translations")
      .eq("id", id)
      .maybeSingle();
    if (error || !existing) {
      console.error("Could not load subject translations.", error);
      throw new Error("Could not load this subject before saving.");
    }
    existingTranslations = existing.translations;
  }
  if (id && fields.parent_kind === "subject") {
    const { data: subjectRows, error: subjectError } = await supabase
      .from("subjects")
      .select("id, parent_id");
    if (subjectError) {
      console.error("Could not verify the subject hierarchy.", subjectError);
      throw new Error("Could not verify the subject hierarchy.");
    }
    const parents = new Map((subjectRows ?? []).map((row) => [row.id, row.parent_id]));
    let parentId: string | null = fields.parent_id;
    const visited = new Set<string>();
    while (parentId) {
      if (parentId === id || visited.has(parentId)) {
        throw new Error("A subject cannot be nested under itself or its descendants.");
      }
      visited.add(parentId);
      parentId = parents.get(parentId) ?? null;
    }
  }
  const subject = {
    name: fields.name,
    translations: mergeTextTranslations(existingTranslations, formData, ["name"]),
    class_id: fields.parent_kind === "class" ? fields.parent_id : null,
    stream_id: fields.parent_kind === "stream" ? fields.parent_id : null,
    parent_id: fields.parent_kind === "subject" ? fields.parent_id : null,
    syllabus_url: fields.syllabus_url || null,
    display_order: fields.display_order,
    is_active: fields.is_active === "true",
  };
  const result = id
    ? await supabase.from("subjects").update(subject).eq("id", id).select("id").maybeSingle()
    : await supabase.from("subjects").insert(subject).select("id").maybeSingle();
  if (result.error) {
    console.error("Could not save subject node.", result.error);
    throw new Error("Could not save the subject node.");
  }
  if (!result.data) throw new Error("This subject node could not be changed.");
  refreshClasses();
}

export async function deleteSubjectAction(formData: FormData) {
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) throw new Error("Invalid subject node.");
  const { supabase } = await requireAdminRole(["admin"]);
  const { data, error } = await supabase
    .from("subjects")
    .delete()
    .eq("id", id.data)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not delete subject node.", error);
    throw new Error("Could not delete this subject. Remove its child subjects first.");
  }
  if (!data) throw new Error("This subject node no longer exists.");
  refreshClasses();
}
