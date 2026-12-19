import type { Json } from "@/types/database";

export type PersonCategory = "principal" | "higher_secondary" | "secondary" | "clerical" | "helper";

export type StaffProfile = {
  id: string;
  name: string;
  category: PersonCategory;
  subject?: string;
  qualification: string;
  joining_year: number;
  previous_experience?: number;
  photo_url: string;
  bio: string;
  display_order: number;
  is_active: boolean;
};

export type Person = StaffProfile & {
  experience_years: number;
  students_taught?: number;
};

export type ClassNode = {
  id: string;
  title: string;
  kind: "grade" | "stream" | "subject";
  grade_level?: number;
  description?: string;
  syllabus_url?: string;
  children?: ClassNode[];
};

export type Post = {
  id: string;
  title: string;
  slug: string;
  cover_url: string;
  excerpt: string;
  category: string;
  author: string;
  published_at: string;
  category_id?: string | null;
  category_slug?: string;
  content_json?: Json;
};

export type Testimonial = {
  id: string;
  name: string;
  role: string;
  batch_year?: number;
  text: string;
  photo_url: string;
  type: "alumni" | "parent" | "student";
  is_visible: boolean;
};

export type Notice = {
  id: string;
  title: string;
  file_url?: string;
  date: string;
  is_pinned: boolean;
};

export type Activity = {
  id: string;
  title: string;
  date: string;
  description: string;
  cover_url: string;
  category: string;
};

export type ImageAsset = {
  src: string;
  alt: string;
};

export type TimelineItem = {
  id: string;
  date: string;
  title: string;
  description: string;
};
