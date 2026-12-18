import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { createServerSupabaseClient, isSupabaseAuthConfigured } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type AdminProfile = Database["public"]["Tables"]["profiles"]["Row"];
export type AdminRole = AdminProfile["role"];

export type AdminContext = {
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>;
  user: User;
  profile: AdminProfile;
};

export const requireAdminContext = cache(async (): Promise<AdminContext> => {
  if (!isSupabaseAuthConfigured()) redirect("/admin/login?error=config");
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError && userError.name !== "AuthSessionMissingError") {
    console.error("Could not verify the admin session.", userError);
    throw new Error("Could not verify the admin session.");
  }
  if (!user) redirect("/admin/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Could not load the admin profile.", profileError);
    throw new Error("Could not load the admin profile.");
  }
  if (!profile) redirect("/admin/login?error=profile");

  return { supabase, user, profile };
});

export async function requireAdminRole(allowedRoles: readonly AdminRole[]) {
  const context = await requireAdminContext();
  if (!allowedRoles.includes(context.profile.role)) redirect("/admin/login?error=role");
  return context;
}

export function canAccessResource(role: AdminRole, resource: string) {
  if (role === "admin") return true;
  const roleResources: Record<Exclude<AdminRole, "admin">, readonly string[]> = {
    principal: ["staff", "notices", "posts"],
    teacher: ["posts"],
    editor: ["notices", "events", "gallery"],
  };
  return roleResources[role].includes(resource);
}
