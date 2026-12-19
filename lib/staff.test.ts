import { describe, expect, it } from "vitest";
import { addStaffMetrics, getExperienceYears, getStudentsTaught } from "./staff";

describe("staff experience metrics", () => {
  it("returns zero experience when someone joins this year or in a future year", () => {
    const now = new Date("2026-01-01T00:00:00Z");

    expect(getExperienceYears(2026, now)).toBe(0);
    expect(getExperienceYears(2028, now)).toBe(0);
  });

  it("updates experience when the year changes", () => {
    expect(getExperienceYears(2020, new Date("2025-12-31T00:00:00Z"))).toBe(5);
    expect(getExperienceYears(2020, new Date("2026-01-01T00:00:00Z"))).toBe(6);
  });

  it("includes optional previous experience in total experience but not school students taught", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const metrics = addStaffMetrics(
      {
        id: "staff-1",
        name: "Test Teacher",
        category: "secondary",
        qualification: "M.Sc., B.Ed.",
        joining_year: 2022,
        previous_experience: 3,
        photo_url: "/person-placeholder.svg",
        bio: "",
        display_order: 1,
        is_active: true,
      },
      150,
      now,
    );

    expect(metrics.experience_years).toBe(7);
    expect(metrics.students_taught).toBe(600);
  });

  it("calculates students taught for teaching categories", () => {
    expect(getStudentsTaught(2020, 150, "secondary", new Date("2026-01-01T00:00:00Z"))).toBe(900);
  });

  it("does not calculate students taught for non-teaching categories", () => {
    expect(getStudentsTaught(2020, 150, "clerical", new Date("2026-01-01T00:00:00Z"))).toBeNull();
    expect(getStudentsTaught(2020, 150, "helper", new Date("2026-01-01T00:00:00Z"))).toBeNull();
  });
});
