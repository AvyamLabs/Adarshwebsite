ALTER TABLE public.staff
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.classes
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.streams
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.subjects
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.categories
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.posts
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.notices
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.events
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.gallery_albums
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.gallery_images
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.testimonials
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.alumni
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');

ALTER TABLE public.site_settings
  ADD COLUMN translations jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(translations) = 'object');
