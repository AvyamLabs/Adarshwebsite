import type { PersonCategory, StaffProfile } from "@/types";

export const teachingCategories: readonly PersonCategory[] = [
  "principal",
  "higher_secondary",
  "secondary",
];

export function getExperienceYears(joiningYear: number, now = new Date(), previousExperience = 0) {
  return Math.max(0, now.getFullYear() - joiningYear) + Math.max(0, previousExperience);
}

export function getStudentsTaught(
  joiningYear: number,
  avgPerYear: number,
  category: PersonCategory,
  now = new Date(),
  categories: readonly PersonCategory[] = teachingCategories,
) {
  if (!categories.includes(category)) return null;
  return getExperienceYears(joiningYear, now) * avgPerYear;
}

export function addStaffMetrics(
  staff: StaffProfile,
  avgPerYear: number,
  now = new Date(),
  categories: readonly PersonCategory[] = teachingCategories,
) {
  const studentsTaught = getStudentsTaught(
    staff.joining_year,
    avgPerYear,
    staff.category,
    now,
    categories,
  );

  return {
    ...staff,
    experience_years: getExperienceYears(staff.joining_year, now, staff.previous_experience ?? 0),
    ...(studentsTaught === null ? {} : { students_taught: studentsTaught }),
  };
}
