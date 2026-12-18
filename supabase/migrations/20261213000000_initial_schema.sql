CREATE TYPE public.profile_role AS ENUM ('admin', 'principal', 'teacher', 'editor');
CREATE TYPE public.staff_category AS ENUM (
  'principal',
  'higher_secondary',
  'secondary',
  'clerical',
  'helper'
);
CREATE TYPE public.post_status AS ENUM ('draft', 'pending', 'published', 'rejected');
CREATE TYPE public.class_node_kind AS ENUM ('division', 'grade');
CREATE TYPE public.event_kind AS ENUM ('event', 'activity');
CREATE TYPE public.contact_status AS ENUM ('new', 'read', 'replied', 'archived');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  name text NOT NULL,
  role public.profile_role NOT NULL DEFAULT 'teacher',
  photo_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category public.staff_category NOT NULL,
  subject text,
  qualification text NOT NULL DEFAULT '',
  experience_years integer NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  students_taught integer CHECK (students_taught IS NULL OR students_taught >= 0),
  photo_url text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind public.class_node_kind NOT NULL,
  parent_id uuid REFERENCES public.classes (id) ON DELETE RESTRICT,
  grade_level smallint CHECK (grade_level IS NULL OR grade_level BETWEEN 1 AND 12),
  description text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT classes_hierarchy_check CHECK (
    (kind = 'division' AND parent_id IS NULL AND grade_level IS NULL)
    OR (kind = 'grade' AND parent_id IS NOT NULL AND grade_level IS NOT NULL)
  )
);

CREATE TABLE public.streams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  class_id uuid REFERENCES public.classes (id) ON DELETE CASCADE,
  parent_id uuid REFERENCES public.streams (id) ON DELETE CASCADE,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT streams_parent_check CHECK (
    (class_id IS NOT NULL AND parent_id IS NULL)
    OR (class_id IS NULL AND parent_id IS NOT NULL)
  )
);

CREATE TABLE public.subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  class_id uuid REFERENCES public.classes (id) ON DELETE CASCADE,
  stream_id uuid REFERENCES public.streams (id) ON DELETE CASCADE,
  parent_id uuid REFERENCES public.subjects (id) ON DELETE CASCADE,
  syllabus_url text,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT subjects_parent_check CHECK (num_nonnulls(class_id, stream_id, parent_id) = 1)
);

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  cover_url text NOT NULL DEFAULT '',
  content_json jsonb NOT NULL DEFAULT '{"type":"doc","content":[]}'::jsonb,
  excerpt text NOT NULL DEFAULT '',
  category_id uuid REFERENCES public.categories (id) ON DELETE SET NULL,
  author_id uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  author_name text,
  status public.post_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT posts_content_json_object CHECK (jsonb_typeof(content_json) = 'object')
);

CREATE TABLE public.notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  file_url text,
  date date NOT NULL DEFAULT current_date,
  is_pinned boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  kind public.event_kind NOT NULL DEFAULT 'event',
  date timestamptz NOT NULL,
  description text NOT NULL DEFAULT '',
  cover_url text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  is_published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.gallery_albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  cover_url text,
  is_published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.gallery_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id uuid NOT NULL REFERENCES public.gallery_albums (id) ON DELETE CASCADE,
  image_url text NOT NULL,
  alt_text text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL DEFAULT '',
  batch_year integer CHECK (batch_year IS NULL OR batch_year BETWEEN 1900 AND 2200),
  text text NOT NULL,
  photo_url text NOT NULL DEFAULT '',
  type text NOT NULL CHECK (type IN ('alumni', 'parent', 'student')),
  is_visible boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.alumni (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  batch integer CHECK (batch IS NULL OR batch BETWEEN 1900 AND 2200),
  achievement text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 30),
  email text NOT NULL CHECK (char_length(email) <= 254),
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 5000),
  status public.contact_status NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.site_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  hero_image_url text NOT NULL DEFAULT '',
  motto text NOT NULL DEFAULT '',
  vision text NOT NULL DEFAULT '',
  mission text NOT NULL DEFAULT '',
  stats jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(stats) = 'array'),
  contact_info jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(contact_info) = 'object'),
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(social_links) = 'object'),
  journey_video_url text NOT NULL DEFAULT '',
  timeline_items jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(timeline_items) = 'array'),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.site_settings (id) VALUES (true);

CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  action text NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  table_name text NOT NULL,
  record_id text NOT NULL,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX staff_category_order_idx ON public.staff (category, display_order) WHERE is_active;
CREATE INDEX classes_parent_order_idx ON public.classes (parent_id, display_order) WHERE is_active;
CREATE UNIQUE INDEX classes_parent_name_idx ON public.classes (parent_id, name) WHERE parent_id IS NOT NULL;
CREATE INDEX streams_class_order_idx ON public.streams (class_id, display_order) WHERE is_active;
CREATE INDEX streams_parent_order_idx ON public.streams (parent_id, display_order) WHERE is_active;
CREATE UNIQUE INDEX streams_class_name_idx ON public.streams (class_id, name) WHERE class_id IS NOT NULL;
CREATE UNIQUE INDEX streams_parent_name_idx ON public.streams (parent_id, name) WHERE parent_id IS NOT NULL;
CREATE INDEX subjects_class_order_idx ON public.subjects (class_id, display_order) WHERE is_active;
CREATE INDEX subjects_stream_order_idx ON public.subjects (stream_id, display_order) WHERE is_active;
CREATE INDEX subjects_parent_order_idx ON public.subjects (parent_id, display_order) WHERE is_active;
CREATE UNIQUE INDEX subjects_class_name_idx ON public.subjects (class_id, name) WHERE class_id IS NOT NULL;
CREATE UNIQUE INDEX subjects_stream_name_idx ON public.subjects (stream_id, name) WHERE stream_id IS NOT NULL;
CREATE UNIQUE INDEX subjects_parent_name_idx ON public.subjects (parent_id, name) WHERE parent_id IS NOT NULL;
CREATE INDEX posts_published_at_idx ON public.posts (published_at DESC) WHERE status = 'published';
CREATE INDEX posts_author_status_idx ON public.posts (author_id, status);
CREATE INDEX notices_date_idx ON public.notices (date DESC);
CREATE INDEX events_date_idx ON public.events (date);
CREATE INDEX gallery_images_album_order_idx ON public.gallery_images (album_id, display_order);
CREATE INDEX testimonials_visible_order_idx ON public.testimonials (display_order) WHERE is_visible;
CREATE INDEX alumni_visible_order_idx ON public.alumni (display_order) WHERE is_visible;
CREATE INDEX contact_messages_status_created_idx ON public.contact_messages (status, created_at DESC);
CREATE INDEX audit_logs_created_at_idx ON public.audit_logs (created_at DESC);

CREATE FUNCTION public.current_user_role()
RETURNS public.profile_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT profile.role
  FROM public.profiles AS profile
  WHERE profile.id = auth.uid()
$$;

CREATE FUNCTION public.has_any_role(allowed_roles public.profile_role[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(public.current_user_role() = ANY (allowed_roles), false)
$$;

CREATE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, role)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(btrim(NEW.raw_user_meta_data ->> 'name'), ''),
      NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
      'School user'
    ),
    'teacher'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE FUNCTION public.protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role
    AND auth.uid() IS NOT NULL
    AND public.current_user_role() IS DISTINCT FROM 'admin'::public.profile_role
  THEN
    RAISE EXCEPTION 'Only an admin can change profile roles';
  END IF;
  RETURN NEW;
END;
$$;

CREATE FUNCTION public.set_post_published_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.status = 'published' AND NEW.published_at IS NULL THEN
    NEW.published_at := now();
  ELSIF TG_OP = 'UPDATE'
    AND NEW.status <> 'published'
    AND NEW.status IS DISTINCT FROM OLD.status
  THEN
    NEW.published_at := NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE FUNCTION public.prevent_teacher_publication_time()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF public.current_user_role() = 'teacher'::public.profile_role
    AND (
      (TG_OP = 'INSERT' AND NEW.published_at IS NOT NULL)
      OR (TG_OP = 'UPDATE' AND NEW.published_at IS DISTINCT FROM OLD.published_at)
    )
  THEN
    RAISE EXCEPTION 'Teachers cannot set post publication timestamps';
  END IF;
  RETURN NEW;
END;
$$;

CREATE FUNCTION public.prevent_principal_post_edits()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF public.current_user_role() = 'principal'::public.profile_role
    AND ROW(
      NEW.title,
      NEW.slug,
      NEW.cover_url,
      NEW.content_json,
      NEW.excerpt,
      NEW.category_id,
      NEW.author_id,
      NEW.author_name
    ) IS DISTINCT FROM ROW(
      OLD.title,
      OLD.slug,
      OLD.cover_url,
      OLD.content_json,
      OLD.excerpt,
      OLD.category_id,
      OLD.author_id,
      OLD.author_name
    )
  THEN
    RAISE EXCEPTION 'Principals can only approve or reject posts';
  END IF;
  RETURN NEW;
END;
$$;

CREATE FUNCTION public.write_audit_log()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  old_row jsonb;
  new_row jsonb;
BEGIN
  IF TG_OP = 'INSERT' THEN
    new_row := to_jsonb(NEW);
  ELSIF TG_OP = 'UPDATE' THEN
    old_row := to_jsonb(OLD);
    new_row := to_jsonb(NEW);
  ELSE
    old_row := to_jsonb(OLD);
  END IF;

  IF TG_TABLE_NAME = 'contact_messages' THEN
    old_row := old_row - ARRAY['name', 'phone', 'email', 'message'];
    new_row := new_row - ARRAY['name', 'phone', 'email', 'message'];
  END IF;

  INSERT INTO public.audit_logs (actor_id, action, table_name, record_id, old_data, new_data)
  VALUES (
    auth.uid(),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(new_row ->> 'id', old_row ->> 'id', 'unknown'),
    old_row,
    new_row
  );

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER auth_user_profile_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

INSERT INTO public.profiles (id, name, role)
SELECT
  auth_user.id,
  COALESCE(
    NULLIF(btrim(auth_user.raw_user_meta_data ->> 'name'), ''),
    NULLIF(split_part(COALESCE(auth_user.email, ''), '@', 1), ''),
    'School user'
  ),
  'teacher'
FROM auth.users AS auth_user
ON CONFLICT (id) DO NOTHING;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER profiles_protect_role BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();
CREATE TRIGGER staff_updated_at BEFORE UPDATE ON public.staff
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER classes_updated_at BEFORE UPDATE ON public.classes
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER streams_updated_at BEFORE UPDATE ON public.streams
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER subjects_updated_at BEFORE UPDATE ON public.subjects
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER categories_updated_at BEFORE UPDATE ON public.categories
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER posts_updated_at BEFORE UPDATE ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER posts_set_published_at BEFORE INSERT OR UPDATE OF status ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.set_post_published_at();
CREATE TRIGGER posts_teacher_publication_guard BEFORE INSERT OR UPDATE ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.prevent_teacher_publication_time();
CREATE TRIGGER posts_principal_guard BEFORE UPDATE ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.prevent_principal_post_edits();
CREATE TRIGGER notices_updated_at BEFORE UPDATE ON public.notices
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER events_updated_at BEFORE UPDATE ON public.events
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER gallery_albums_updated_at BEFORE UPDATE ON public.gallery_albums
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER gallery_images_updated_at BEFORE UPDATE ON public.gallery_images
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER testimonials_updated_at BEFORE UPDATE ON public.testimonials
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER alumni_updated_at BEFORE UPDATE ON public.alumni
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER site_settings_updated_at BEFORE UPDATE ON public.site_settings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER staff_audit AFTER INSERT OR UPDATE OR DELETE ON public.staff
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER profiles_audit AFTER INSERT OR UPDATE OR DELETE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER classes_audit AFTER INSERT OR UPDATE OR DELETE ON public.classes
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER streams_audit AFTER INSERT OR UPDATE OR DELETE ON public.streams
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER subjects_audit AFTER INSERT OR UPDATE OR DELETE ON public.subjects
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER categories_audit AFTER INSERT OR UPDATE OR DELETE ON public.categories
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER posts_audit AFTER INSERT OR UPDATE OR DELETE ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER notices_audit AFTER INSERT OR UPDATE OR DELETE ON public.notices
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER events_audit AFTER INSERT OR UPDATE OR DELETE ON public.events
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER gallery_albums_audit AFTER INSERT OR UPDATE OR DELETE ON public.gallery_albums
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER gallery_images_audit AFTER INSERT OR UPDATE OR DELETE ON public.gallery_images
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER testimonials_audit AFTER INSERT OR UPDATE OR DELETE ON public.testimonials
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER alumni_audit AFTER INSERT OR UPDATE OR DELETE ON public.alumni
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER contact_messages_audit AFTER INSERT OR UPDATE OR DELETE ON public.contact_messages
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER site_settings_audit AFTER INSERT OR UPDATE OR DELETE ON public.site_settings
FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_read ON public.profiles
FOR SELECT TO authenticated
USING (
  id = auth.uid()
  OR public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[])
);
CREATE POLICY profiles_update_self ON public.profiles
FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid() AND role = public.current_user_role());
CREATE POLICY profiles_admin_all ON public.profiles
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin']::public.profile_role[]));

CREATE POLICY staff_read_active ON public.staff
FOR SELECT TO anon, authenticated
USING (
  is_active
  OR public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[])
);
CREATE POLICY staff_admin_principal_manage ON public.staff
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[]));

CREATE POLICY classes_read_active ON public.classes
FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY classes_admin_manage ON public.classes
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin']::public.profile_role[]));

CREATE POLICY streams_read_active ON public.streams
FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY streams_admin_manage ON public.streams
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin']::public.profile_role[]));

CREATE POLICY subjects_read_active ON public.subjects
FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY subjects_admin_manage ON public.subjects
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin']::public.profile_role[]));

CREATE POLICY categories_read_active ON public.categories
FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY categories_admin_manage ON public.categories
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin']::public.profile_role[]));

CREATE POLICY posts_read_published_authored_or_reviewer ON public.posts
FOR SELECT TO anon, authenticated
USING (
  (status = 'published' AND published_at IS NOT NULL AND published_at <= now())
  OR author_id = auth.uid()
  OR public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[])
);
CREATE POLICY posts_teacher_create ON public.posts
FOR INSERT TO authenticated
WITH CHECK (
  public.has_any_role(ARRAY['teacher']::public.profile_role[])
  AND author_id = auth.uid()
  AND status IN ('draft', 'pending')
);
CREATE POLICY posts_teacher_update_own ON public.posts
FOR UPDATE TO authenticated
USING (
  public.has_any_role(ARRAY['teacher']::public.profile_role[])
  AND author_id = auth.uid()
  AND status IN ('draft', 'pending')
)
WITH CHECK (
  public.has_any_role(ARRAY['teacher']::public.profile_role[])
  AND author_id = auth.uid()
  AND status IN ('draft', 'pending')
);
CREATE POLICY posts_principal_review ON public.posts
FOR UPDATE TO authenticated
USING (
  public.has_any_role(ARRAY['principal']::public.profile_role[])
  AND status = 'pending'
)
WITH CHECK (
  public.has_any_role(ARRAY['principal']::public.profile_role[])
  AND status IN ('published', 'rejected')
);
CREATE POLICY posts_admin_manage ON public.posts
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin']::public.profile_role[]));

CREATE POLICY notices_read_published ON public.notices
FOR SELECT TO anon, authenticated
USING (
  is_published
  OR public.has_any_role(ARRAY['admin', 'principal', 'editor']::public.profile_role[])
);
CREATE POLICY notices_admin_principal_editor_manage ON public.notices
FOR ALL TO authenticated
USING (
  public.has_any_role(ARRAY['admin', 'principal', 'editor']::public.profile_role[])
)
WITH CHECK (
  public.has_any_role(ARRAY['admin', 'principal', 'editor']::public.profile_role[])
);

CREATE POLICY events_read_published ON public.events
FOR SELECT TO anon, authenticated
USING (
  is_published
  OR public.has_any_role(ARRAY['admin', 'editor']::public.profile_role[])
);
CREATE POLICY events_admin_editor_manage ON public.events
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin', 'editor']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin', 'editor']::public.profile_role[]));

CREATE POLICY gallery_albums_read_published ON public.gallery_albums
FOR SELECT TO anon, authenticated
USING (
  is_published
  OR public.has_any_role(ARRAY['admin', 'editor']::public.profile_role[])
);
CREATE POLICY gallery_albums_admin_editor_manage ON public.gallery_albums
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin', 'editor']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin', 'editor']::public.profile_role[]));

CREATE POLICY gallery_images_read_published_album ON public.gallery_images
FOR SELECT TO anon, authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.gallery_albums AS album
    WHERE album.id = gallery_images.album_id
      AND album.is_published
  )
  OR public.has_any_role(ARRAY['admin', 'editor']::public.profile_role[])
);
CREATE POLICY gallery_images_admin_editor_manage ON public.gallery_images
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin', 'editor']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin', 'editor']::public.profile_role[]));

CREATE POLICY testimonials_read_visible ON public.testimonials
FOR SELECT TO anon, authenticated
USING (is_visible OR public.has_any_role(ARRAY['admin']::public.profile_role[]));
CREATE POLICY testimonials_admin_manage ON public.testimonials
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin']::public.profile_role[]));

CREATE POLICY alumni_read_visible ON public.alumni
FOR SELECT TO anon, authenticated
USING (is_visible OR public.has_any_role(ARRAY['admin']::public.profile_role[]));
CREATE POLICY alumni_admin_manage ON public.alumni
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin']::public.profile_role[]));

CREATE POLICY contact_messages_admin_manage ON public.contact_messages
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin']::public.profile_role[]));

CREATE POLICY site_settings_public_read ON public.site_settings
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY site_settings_admin_manage ON public.site_settings
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin']::public.profile_role[]));

CREATE POLICY audit_logs_admin_read ON public.audit_logs
FOR SELECT TO authenticated
USING (public.has_any_role(ARRAY['admin']::public.profile_role[]));

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_any_role(public.profile_role[]) TO anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_profile_role() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_post_published_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_teacher_publication_time() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_principal_post_edits() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.write_audit_log() FROM PUBLIC, anon, authenticated;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'school-media',
  'school-media',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY school_media_public_read ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'school-media');
CREATE POLICY school_media_authenticated_upload ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'school-media'
  AND public.has_any_role(ARRAY['admin', 'principal', 'teacher', 'editor']::public.profile_role[])
);
CREATE POLICY school_media_authenticated_update ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'school-media'
  AND public.has_any_role(ARRAY['admin', 'principal', 'teacher', 'editor']::public.profile_role[])
)
WITH CHECK (
  bucket_id = 'school-media'
  AND public.has_any_role(ARRAY['admin', 'principal', 'teacher', 'editor']::public.profile_role[])
);
CREATE POLICY school_media_authenticated_delete ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'school-media'
  AND public.has_any_role(ARRAY['admin', 'principal', 'teacher', 'editor']::public.profile_role[])
);
