export type Json = string | number | boolean | null | Json[] | { [key: string]: Json | undefined };

type Table<Row extends Record<string, unknown>> = {
  Row: Row;
  Insert: Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<{
        id: string;
        name: string;
        role: "admin" | "principal" | "teacher" | "editor";
        photo_url: string | null;
        created_at: string;
        updated_at: string;
      }>;
      staff: Table<{
        id: string;
        name: string;
        category: "principal" | "higher_secondary" | "secondary" | "clerical" | "helper";
        subject: string | null;
        qualification: string;
        joining_year: number;
        previous_experience: number;
        photo_url: string;
        bio: string;
        translations: Json;
        is_demo: boolean;
        display_order: number;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      classes: Table<{
        id: string;
        name: string;
        kind: "division" | "grade";
        parent_id: string | null;
        grade_level: number | null;
        description: string;
        translations: Json;
        is_demo: boolean;
        display_order: number;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      streams: Table<{
        id: string;
        name: string;
        class_id: string | null;
        parent_id: string | null;
        translations: Json;
        is_demo: boolean;
        display_order: number;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      subjects: Table<{
        id: string;
        name: string;
        class_id: string | null;
        stream_id: string | null;
        parent_id: string | null;
        syllabus_url: string | null;
        translations: Json;
        is_demo: boolean;
        display_order: number;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      categories: Table<{
        id: string;
        name: string;
        slug: string;
        description: string;
        translations: Json;
        is_demo: boolean;
        display_order: number;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      posts: Table<{
        id: string;
        title: string;
        slug: string;
        cover_url: string;
        content_json: Json;
        excerpt: string;
        category_id: string | null;
        author_id: string | null;
        author_name: string | null;
        status: "draft" | "pending" | "published" | "rejected";
        published_at: string | null;
        translations: Json;
        is_demo: boolean;
        created_at: string;
        updated_at: string;
      }>;
      notices: Table<{
        id: string;
        title: string;
        file_url: string | null;
        date: string;
        is_pinned: boolean;
        is_published: boolean;
        translations: Json;
        is_demo: boolean;
        created_at: string;
        updated_at: string;
      }>;
      events: Table<{
        id: string;
        title: string;
        kind: "event" | "activity";
        date: string;
        description: string;
        cover_url: string;
        category: string;
        translations: Json;
        is_demo: boolean;
        is_published: boolean;
        display_order: number;
        created_at: string;
        updated_at: string;
      }>;
      gallery_albums: Table<{
        id: string;
        title: string;
        slug: string;
        description: string;
        cover_url: string | null;
        translations: Json;
        is_demo: boolean;
        is_published: boolean;
        display_order: number;
        created_at: string;
        updated_at: string;
      }>;
      gallery_images: Table<{
        id: string;
        album_id: string;
        image_url: string;
        alt_text: string;
        translations: Json;
        is_demo: boolean;
        display_order: number;
        created_at: string;
        updated_at: string;
      }>;
      testimonials: Table<{
        id: string;
        name: string;
        role: string;
        batch_year: number | null;
        text: string;
        translations: Json;
        is_demo: boolean;
        photo_url: string;
        type: "alumni" | "parent" | "student";
        is_visible: boolean;
        display_order: number;
        created_at: string;
        updated_at: string;
      }>;
      alumni: Table<{
        id: string;
        name: string;
        batch: number | null;
        achievement: string;
        translations: Json;
        is_demo: boolean;
        photo_url: string;
        display_order: number;
        is_visible: boolean;
        created_at: string;
        updated_at: string;
      }>;
      contact_messages: Table<{
        id: string;
        name: string;
        phone: string;
        email: string;
        message: string;
        status: "new" | "read" | "replied" | "archived";
        created_at: string;
      }>;
      site_settings: Table<{
        id: boolean;
        hero_image_url: string;
        about_banner_image_url: string;
        about_image_url: string;
        mission_image_url: string;
        vision_image_url: string;
        journey_poster_url: string;
        trust_name: string;
        trust_quote: string;
        motto: string;
        vision: string;
        mission: string;
        stats: Json;
        contact_info: Json;
        social_links: Json;
        journey_video_url: string;
        timeline_items: Json;
        translations: Json;
        is_demo: boolean;
        avg_students_per_year: number;
        teaching_categories: (
          "principal" | "higher_secondary" | "secondary" | "clerical" | "helper"
        )[];
        updated_at: string;
      }>;
      audit_logs: Table<{
        id: string;
        actor_id: string | null;
        action: "INSERT" | "UPDATE" | "DELETE";
        table_name: string;
        record_id: string;
        old_data: Json | null;
        new_data: Json | null;
        created_at: string;
      }>;
    };
    Views: Record<string, never>;
    Functions: {
      reorder_staff: {
        Args: {
          p_category: Database["public"]["Enums"]["staff_category"];
          p_staff_ids: string[];
        };
        Returns: undefined;
      };
      remove_demo_content: {
        Args: Record<string, never>;
        Returns: Json;
      };
    };
    Enums: {
      profile_role: "admin" | "principal" | "teacher" | "editor";
      staff_category: "principal" | "higher_secondary" | "secondary" | "clerical" | "helper";
      post_status: "draft" | "pending" | "published" | "rejected";
      class_node_kind: "division" | "grade";
      event_kind: "event" | "activity";
      contact_status: "new" | "read" | "replied" | "archived";
    };
    CompositeTypes: Record<string, never>;
  };
};
