import { createHash } from "node:crypto";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { aboutPageData } from "../data/about";
import { activities } from "../data/activities";
import { classTree } from "../data/classes";
import { homePageData } from "../data/home";
import { notices } from "../data/notices";
import { people } from "../data/people";
import { posts } from "../data/posts";
import { testimonials } from "../data/testimonials";
import enMessages from "../messages/en.json";
import { siteConfig } from "../data/site";
import type { ClassNode } from "../types";

type SeedRow = Record<string, unknown>;

loadEnvConfig(process.cwd());

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running npm run seed.",
  );
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    detectSessionInUrl: false,
    persistSession: false,
  },
});

function seedUuid(table: string, key: string) {
  const chars = createHash("sha256")
    .update(`adarsh-school:${table}:${key}`)
    .digest("hex")
    .slice(0, 32)
    .split("");
  chars[12] = "5";
  chars[16] = ((Number.parseInt(chars[16], 16) & 0x3) | 0x8).toString(16);
  const hex = chars.join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function failOnError(label: string, error: { code?: string; message: string } | null): void {
  if (error) {
    throw new Error(`Could not seed ${label} (${error.code || "unknown"}): ${error.message}`);
  }
}

async function upsertRows(
  label: string,
  table:
    | "staff"
    | "classes"
    | "streams"
    | "subjects"
    | "categories"
    | "posts"
    | "notices"
    | "events"
    | "gallery_albums"
    | "gallery_images"
    | "testimonials"
    | "alumni"
    | "site_settings",
  rows: SeedRow[],
) {
  if (rows.length === 0) return;
  const { error } = await supabase.from(table).upsert(rows, { onConflict: "id" });
  failOnError(label, error);
  console.log(`Seeded ${rows.length} ${label}.`);
}

const divisions = [
  {
    id: seedUuid("classes", "division-secondary"),
    name: "Secondary",
    display_order: 1,
    is_demo: true,
  },
  {
    id: seedUuid("classes", "division-higher-secondary"),
    name: "Higher Secondary",
    display_order: 2,
    is_demo: true,
  },
];

const classes = classTree.map((node, index) => {
  const gradeLevel = Number(node.id.match(/\d+/)?.[0]);
  if (!Number.isInteger(gradeLevel)) {
    throw new Error(`Could not determine grade level from class id "${node.id}".`);
  }

  const divisionKey = gradeLevel >= 11 ? "division-higher-secondary" : "division-secondary";
  return {
    id: seedUuid("classes", node.id),
    name: node.title,
    kind: "grade",
    parent_id: seedUuid("classes", divisionKey),
    grade_level: gradeLevel,
    description: node.description ?? "",
    display_order: index + 1,
    is_active: true,
    is_demo: true,
  };
});

const streams: SeedRow[] = [];
const subjects: SeedRow[] = [];

function addSubject(
  node: ClassNode,
  gradeId: string,
  streamId: string | null,
  parentSubjectId: string | null = null,
) {
  const subjectId = seedUuid("subjects", node.id);
  subjects.push({
    id: subjectId,
    name: node.title,
    class_id: parentSubjectId ? null : streamId ? null : gradeId,
    stream_id: parentSubjectId || !streamId ? null : streamId,
    parent_id: parentSubjectId,
    syllabus_url: node.syllabus_url ?? null,
    display_order: subjects.length + 1,
    is_active: true,
    is_demo: true,
  });

  for (const child of node.children ?? []) {
    if (child.kind !== "subject") {
      throw new Error(`Subject "${node.id}" contains a non-subject child.`);
    }
    addSubject(child, gradeId, streamId, subjectId);
  }
}

function addClassChildren(
  nodes: ClassNode[],
  gradeId: string,
  parentStreamId: string | null = null,
) {
  for (const node of nodes) {
    if (node.kind === "stream") {
      const streamId = seedUuid("streams", node.id);
      streams.push({
        id: streamId,
        name: node.title,
        class_id: parentStreamId ? null : gradeId,
        parent_id: parentStreamId,
        display_order: streams.length + 1,
        is_active: true,
        is_demo: true,
      });
      addClassChildren(node.children ?? [], gradeId, streamId);
      continue;
    }

    if (node.kind === "subject") {
      addSubject(node, gradeId, parentStreamId);
      continue;
    }

    throw new Error(`Unexpected nested class node "${node.id}".`);
  }
}

for (const node of classTree) {
  addClassChildren(node.children ?? [], seedUuid("classes", node.id));
}

async function seed() {
  const staffRows = people.map(({ id, ...person }) => ({
    id: seedUuid("staff", id),
    ...person,
    is_demo: true,
  }));
  const categoryRows = Array.from(
    new Map(posts.map((post) => [slugify(post.category), post.category])).entries(),
  ).map(([slug, name], index) => ({
    id: seedUuid("categories", slug),
    name,
    slug,
    display_order: index + 1,
    is_active: true,
    is_demo: true,
  }));
  const categoryIdBySlug = new Map(categoryRows.map((category) => [category.slug, category.id]));
  const postRows = posts.map((post) => ({
    id: seedUuid("posts", post.id),
    title: post.title,
    slug: post.slug,
    cover_url: post.cover_url,
    excerpt: post.excerpt,
    content_json: {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: post.excerpt }] }],
    },
    category_id: categoryIdBySlug.get(slugify(post.category)),
    author_id: null,
    author_name: post.author,
    status: "published",
    published_at: `${post.published_at}T12:00:00Z`,
    is_demo: true,
  }));
  const noticeRows = notices.map((notice) => ({
    id: seedUuid("notices", notice.id),
    title: notice.title,
    file_url: notice.file_url ?? null,
    date: notice.date,
    is_pinned: notice.is_pinned,
    is_published: true,
    is_demo: true,
  }));
  const eventRows = activities.map((activity, index) => ({
    id: seedUuid("events", activity.id),
    title: activity.title,
    kind: "activity",
    date: `${activity.date}T12:00:00Z`,
    description: activity.description,
    cover_url: activity.cover_url,
    category: activity.category,
    is_published: true,
    display_order: index + 1,
    is_demo: true,
  }));
  const galleryAlbumId = seedUuid("gallery_albums", "school-life");
  const galleryAlbumRows = [
    {
      id: galleryAlbumId,
      title: "School Life",
      slug: "school-life",
      description: "Learning, celebrations, sports, and community life at Adarsh School.",
      cover_url: activities[0]?.cover_url ?? null,
      is_published: true,
      display_order: 1,
      is_demo: true,
    },
  ];
  const galleryImageRows = activities.map((activity, index) => ({
    id: seedUuid("gallery_images", activity.id),
    album_id: galleryAlbumId,
    image_url: activity.cover_url,
    alt_text: activity.title,
    display_order: index + 1,
    is_demo: true,
  }));
  const testimonialRows = testimonials.map((testimonial, index) => ({
    id: seedUuid("testimonials", testimonial.id),
    name: testimonial.name,
    role: testimonial.role,
    batch_year: testimonial.batch_year ?? null,
    text: testimonial.text,
    photo_url: testimonial.photo_url,
    type: testimonial.type,
    is_visible: testimonial.is_visible,
    display_order: index + 1,
    is_demo: true,
  }));
  const alumniRows = aboutPageData.alumni.map((alumnus, index) => ({
    id: seedUuid("alumni", alumnus.id),
    name: alumnus.name,
    batch: Number(alumnus.batch),
    achievement:
      enMessages.about.alumni[alumnus.achievementId as keyof typeof enMessages.about.alumni],
    photo_url: alumnus.photo,
    display_order: index + 1,
    is_visible: true,
    is_demo: true,
  }));
  const siteSettingsRows = [
    {
      id: true,
      hero_image_url: homePageData.heroImage,
      about_banner_image_url: aboutPageData.bannerImage,
      about_image_url: aboutPageData.schoolImage,
      mission_image_url: aboutPageData.missionImage,
      vision_image_url: aboutPageData.visionImage,
      journey_poster_url: aboutPageData.journeyPoster,
      trust_name: "Akhil Anjana Kelavani Mandal Patan",
      trust_quote: enMessages.about.intro.text,
      is_demo: true,
      motto: enMessages.home.values.mottoText,
      vision: enMessages.home.values.visionText,
      mission: enMessages.home.values.missionText,
      stats: homePageData.stats,
      contact_info: {
        address: siteConfig.contact.address,
        phone: siteConfig.contact.phone,
        email: siteConfig.contact.email,
        office_hours: "",
        map_url: "",
      },
      social_links: Object.fromEntries(siteConfig.socials.map(({ key, href }) => [key, href])),
      journey_video_url: aboutPageData.journeyVideo,
      avg_students_per_year: 150,
      teaching_categories: ["principal", "higher_secondary", "secondary"],
      timeline_items: [
        {
          id: "foundation",
          date: "1998",
          title: enMessages.about.journey.foundationTitle,
          description: enMessages.about.journey.foundationDescription,
        },
        {
          id: "newSpaces",
          date: "2010",
          title: enMessages.about.journey.newSpacesTitle,
          description: enMessages.about.journey.newSpacesDescription,
        },
        {
          id: "today",
          date: enMessages.about.journey.todayDate,
          title: enMessages.about.journey.todayTitle,
          description: enMessages.about.journey.todayDescription,
        },
      ],
      translations: {
        gu: {
          trust_quote:
            "અમારી દ્રષ્ટિ એવું વાતાવરણ ઊભું કરવાની છે જ્યાં જ્ઞાન મૂલ્યોને મળે, તકો આકાંક્ષાઓને મળે અને દરેક વિદ્યાર્થીના સ્વપ્નને ઉડવાની પાંખો મળે. કારણ કે આવતીકાલને વધુ સારી બનાવવાની શરૂઆત આજની પેઢીને શિક્ષિત કરવાથી થાય છે.",
        },
        hi: {
          trust_quote:
            "हमारा दृष्टिकोण ऐसा वातावरण बनाना है जहाँ ज्ञान मूल्यों से मिले, अवसर आकांक्षाओं से मिलें और हर विद्यार्थी के सपने को उड़ने के पंख मिलें। क्योंकि बेहतर कल का निर्माण आज की पीढ़ी को शिक्षित करने से शुरू होता है।",
        },
      },
    },
  ];

  await upsertRows("staff", "staff", staffRows);
  await upsertRows(
    "class divisions",
    "classes",
    divisions.map((division) => ({
      ...division,
      kind: "division",
      parent_id: null,
      grade_level: null,
      description: "",
      is_active: true,
    })),
  );
  await upsertRows("classes", "classes", classes);
  await upsertRows("streams", "streams", streams);
  await upsertRows("subjects", "subjects", subjects);
  await upsertRows("categories", "categories", categoryRows);
  await upsertRows("posts", "posts", postRows);
  await upsertRows("notices", "notices", noticeRows);
  await upsertRows("events and activities", "events", eventRows);
  await upsertRows("gallery albums", "gallery_albums", galleryAlbumRows);
  await upsertRows("gallery images", "gallery_images", galleryImageRows);
  await upsertRows("testimonials", "testimonials", testimonialRows);
  await upsertRows("alumni", "alumni", alumniRows);
  await upsertRows("site settings", "site_settings", siteSettingsRows);
}

seed().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Database seeding failed.");
  process.exitCode = 1;
});
