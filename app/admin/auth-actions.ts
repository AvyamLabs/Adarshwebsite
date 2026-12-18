"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type LoginActionState = {
  error?: string;
};

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export async function loginAction(
  _previousState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Enter a valid email address and password." };

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    if (error) console.error("Admin sign-in was rejected.", error);
    return { error: "Sign-in failed. Check your credentials and try again." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Could not verify the staff profile after sign-in.", profileError);
    await supabase.auth.signOut();
    return { error: "We could not verify your staff access. Please try again later." };
  }
  if (!profile) {
    await supabase.auth.signOut();
    return { error: "This account does not have an active staff profile." };
  }

  redirect("/admin");
}

export async function logoutAction() {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Admin sign-out failed.", error);
    throw new Error("Could not sign out. Please try again.");
  }
  redirect("/admin/login");
}
