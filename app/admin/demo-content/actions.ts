"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminRole } from "@/lib/admin/auth";

export async function removeDemoContentAction() {
  const { supabase } = await requireAdminRole(["admin"]);
  const { error } = await supabase.rpc("remove_demo_content");
  if (error) {
    console.error("Could not remove demo content.", error);
    throw new Error("Could not safely remove demo content. No demo records were removed.");
  }

  revalidatePath("/admin/demo-content");
  revalidatePath("/admin");
  for (const locale of ["en", "gu", "hi"]) {
    for (const page of ["", "/about", "/teachers", "/classes", "/blog", "/gallery", "/notices"]) {
      revalidatePath(`/${locale}${page}`);
    }
    revalidatePath(`/${locale}/blog/[slug]`, "page");
  }

  redirect("/admin/demo-content?removed=1");
}
