"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminRole } from "@/lib/admin/auth";

export async function updateMessageStatusAction(formData: FormData) {
  const parsed = z
    .object({
      id: z.string().uuid(),
      status: z.enum(["new", "read", "replied", "archived"]),
    })
    .safeParse({
      id: formData.get("id"),
      status: formData.get("status"),
    });
  if (!parsed.success) throw new Error("Invalid contact message update.");

  const { supabase } = await requireAdminRole(["admin"]);
  const { data, error } = await supabase
    .from("contact_messages")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not update contact message status.", error);
    throw new Error("Could not update this message.");
  }
  if (!data) throw new Error("This message no longer exists.");
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}
