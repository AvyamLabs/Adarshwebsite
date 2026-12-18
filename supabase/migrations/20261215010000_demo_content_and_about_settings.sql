ALTER TABLE public.staff
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.classes
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.streams
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.subjects
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.categories
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.posts
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.notices
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.events
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.gallery_albums
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.gallery_images
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.testimonials
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.alumni
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

ALTER TABLE public.site_settings
  ADD COLUMN about_banner_image_url text NOT NULL DEFAULT '',
  ADD COLUMN about_image_url text NOT NULL DEFAULT '',
  ADD COLUMN mission_image_url text NOT NULL DEFAULT '',
  ADD COLUMN vision_image_url text NOT NULL DEFAULT '',
  ADD COLUMN journey_poster_url text NOT NULL DEFAULT '',
  ADD COLUMN trust_name text NOT NULL DEFAULT '',
  ADD COLUMN trust_quote text NOT NULL DEFAULT '',
  ADD COLUMN is_demo boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.mark_content_as_real()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF auth.role() = 'authenticated' THEN
    NEW.is_demo := false;
  END IF;
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'staff', 'classes', 'streams', 'subjects', 'categories', 'posts', 'notices',
    'events', 'gallery_albums', 'gallery_images', 'testimonials', 'alumni',
    'site_settings'
  ]
  LOOP
    EXECUTE format(
      'CREATE TRIGGER mark_%I_as_real BEFORE INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.mark_content_as_real()',
      table_name,
      table_name
    );
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.remove_demo_content()
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  removed jsonb;
  deleted_rows integer;
BEGIN
  IF NOT public.has_any_role(ARRAY['admin']::public.profile_role[]) THEN
    RAISE EXCEPTION 'Only administrators can remove demo content' USING ERRCODE = '42501';
  END IF;

  SELECT jsonb_build_object(
    'staff', (SELECT count(*) FROM public.staff WHERE is_demo),
    'classes', (SELECT count(*) FROM public.classes WHERE is_demo),
    'streams', (SELECT count(*) FROM public.streams WHERE is_demo),
    'subjects', (SELECT count(*) FROM public.subjects WHERE is_demo),
    'categories', (SELECT count(*) FROM public.categories WHERE is_demo),
    'posts', (SELECT count(*) FROM public.posts WHERE is_demo),
    'notices', (SELECT count(*) FROM public.notices WHERE is_demo),
    'events', (SELECT count(*) FROM public.events WHERE is_demo),
    'gallery_albums', (SELECT count(*) FROM public.gallery_albums WHERE is_demo),
    'gallery_images', (SELECT count(*) FROM public.gallery_images WHERE is_demo),
    'testimonials', (SELECT count(*) FROM public.testimonials WHERE is_demo),
    'alumni', (SELECT count(*) FROM public.alumni WHERE is_demo),
    'site_settings', (SELECT count(*) FROM public.site_settings WHERE is_demo)
  ) INTO removed;

  WITH RECURSIVE protected(id) AS (
    SELECT id FROM public.subjects WHERE NOT is_demo
    UNION
    SELECT parent.id
    FROM public.subjects parent
    JOIN public.subjects child ON child.parent_id = parent.id
    JOIN protected ON protected.id = child.id
  )
  UPDATE public.subjects SET is_demo = false
  WHERE id IN (SELECT id FROM protected) AND is_demo;

  WITH RECURSIVE protected(id) AS (
    SELECT id FROM public.streams WHERE NOT is_demo
    UNION
    SELECT stream_id FROM public.subjects WHERE NOT is_demo AND stream_id IS NOT NULL
    UNION
    SELECT parent.id
    FROM public.streams parent
    JOIN public.streams child ON child.parent_id = parent.id
    JOIN protected ON protected.id = child.id
  )
  UPDATE public.streams SET is_demo = false
  WHERE id IN (SELECT id FROM protected) AND is_demo;

  WITH RECURSIVE protected(id) AS (
    SELECT id FROM public.classes WHERE NOT is_demo
    UNION
    SELECT class_id FROM public.streams WHERE NOT is_demo AND class_id IS NOT NULL
    UNION
    SELECT class_id FROM public.subjects WHERE NOT is_demo AND class_id IS NOT NULL
    UNION
    SELECT parent.id
    FROM public.classes parent
    JOIN public.classes child ON child.parent_id = parent.id
    JOIN protected ON protected.id = child.id
  )
  UPDATE public.classes SET is_demo = false
  WHERE id IN (SELECT id FROM protected) AND is_demo;

  UPDATE public.categories
  SET is_demo = false
  WHERE is_demo AND id IN (
    SELECT category_id FROM public.posts WHERE NOT is_demo AND category_id IS NOT NULL
  );

  UPDATE public.gallery_albums
  SET is_demo = false
  WHERE is_demo AND EXISTS (
    SELECT 1
    FROM public.gallery_images
    WHERE gallery_images.album_id = gallery_albums.id
      AND NOT gallery_images.is_demo
  );

  UPDATE public.posts
  SET category_id = NULL
  WHERE NOT is_demo
    AND category_id IN (SELECT id FROM public.categories WHERE is_demo);

  DELETE FROM public.gallery_images WHERE is_demo;
  DELETE FROM public.posts WHERE is_demo;
  DELETE FROM public.testimonials WHERE is_demo;
  DELETE FROM public.alumni WHERE is_demo;
  DELETE FROM public.events WHERE is_demo;
  DELETE FROM public.notices WHERE is_demo;
  DELETE FROM public.staff WHERE is_demo;
  DELETE FROM public.categories WHERE is_demo;
  DELETE FROM public.gallery_albums WHERE is_demo;

  LOOP
    DELETE FROM public.subjects subject
    WHERE subject.is_demo
      AND NOT EXISTS (
        SELECT 1 FROM public.subjects child
        WHERE child.parent_id = subject.id
      );
    GET DIAGNOSTICS deleted_rows = ROW_COUNT;
    EXIT WHEN deleted_rows = 0;
  END LOOP;
  IF EXISTS (SELECT 1 FROM public.subjects WHERE is_demo) THEN
    RAISE EXCEPTION 'Could not safely remove demo subjects with user-created descendants';
  END IF;

  LOOP
    DELETE FROM public.streams stream
    WHERE stream.is_demo
      AND NOT EXISTS (
        SELECT 1 FROM public.streams child
        WHERE child.parent_id = stream.id
      );
    GET DIAGNOSTICS deleted_rows = ROW_COUNT;
    EXIT WHEN deleted_rows = 0;
  END LOOP;
  IF EXISTS (SELECT 1 FROM public.streams WHERE is_demo) THEN
    RAISE EXCEPTION 'Could not safely remove demo streams with user-created descendants';
  END IF;

  DELETE FROM public.classes WHERE is_demo AND kind = 'grade';
  DELETE FROM public.classes WHERE is_demo;

  UPDATE public.site_settings
  SET hero_image_url = '',
      about_banner_image_url = '',
      about_image_url = '',
      mission_image_url = '',
      vision_image_url = '',
      journey_poster_url = '',
      trust_name = '',
      trust_quote = '',
      motto = '',
      vision = '',
      mission = '',
      stats = '[]'::jsonb,
      contact_info = '{}'::jsonb,
      social_links = '{}'::jsonb,
      journey_video_url = '',
      timeline_items = '[]'::jsonb,
      translations = '{}'::jsonb,
      is_demo = false
  WHERE is_demo;

  RETURN removed;
END;
$$;

REVOKE ALL ON FUNCTION public.remove_demo_content() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.remove_demo_content() TO authenticated;
