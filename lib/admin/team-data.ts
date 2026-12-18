import "server-only";
import { teachingCategories } from "@/lib/staff";
import type { createServerSupabaseClient } from "@/lib/supabase/server";

type AdminSupabase = Awaited<ReturnType<typeof createServerSupabaseClient>>;

export async function getTeamMetricsSettings(supabase: AdminSupabase) {
  const { data, error } = await supabase
    .from("site_settings")
    .select("avg_students_per_year, teaching_categories")
    .eq("id", true)
    .maybeSingle();

  if (error) {
    console.error("Could not load team metrics settings.", error);
    throw new Error("Could not load team metrics settings.");
  }

  return {
    avgStudentsPerYear: data?.avg_students_per_year ?? 150,
    teachingCategories: data?.teaching_categories ?? teachingCategories,
  };
}
