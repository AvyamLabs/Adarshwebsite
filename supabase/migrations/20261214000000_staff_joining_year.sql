ALTER TABLE public.staff
ADD COLUMN joining_year integer;

UPDATE public.staff
SET joining_year = GREATEST(
  1950,
  date_part('year', CURRENT_DATE)::integer - experience_years
);

ALTER TABLE public.staff
  ALTER COLUMN joining_year SET NOT NULL,
  ADD CONSTRAINT staff_joining_year_range
    CHECK (joining_year >= 1950),
  DROP COLUMN experience_years,
  DROP COLUMN students_taught;

ALTER TABLE public.site_settings
  ADD COLUMN avg_students_per_year integer NOT NULL DEFAULT 150
    CHECK (avg_students_per_year BETWEEN 1 AND 10000),
  ADD COLUMN teaching_categories public.staff_category[] NOT NULL
    DEFAULT ARRAY[
      'principal'::public.staff_category,
      'higher_secondary'::public.staff_category,
      'secondary'::public.staff_category
    ],
  ADD CONSTRAINT site_settings_teaching_categories_check
    CHECK (
      teaching_categories <@ ARRAY[
        'principal'::public.staff_category,
        'higher_secondary'::public.staff_category,
        'secondary'::public.staff_category
      ]
    );

DROP POLICY IF EXISTS staff_read_active ON public.staff;
CREATE POLICY staff_read_active ON public.staff
FOR SELECT TO anon, authenticated
USING (
  is_active
  OR public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[])
);

DROP POLICY IF EXISTS staff_admin_principal_manage ON public.staff;
CREATE POLICY staff_admin_principal_manage ON public.staff
FOR ALL TO authenticated
USING (public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[]))
WITH CHECK (public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[]));

CREATE OR REPLACE FUNCTION public.validate_staff_joining_year()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.joining_year < 1950
    OR NEW.joining_year > date_part('year', CURRENT_DATE)::integer THEN
    RAISE EXCEPTION 'joining_year must be between 1950 and the current year';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER staff_validate_joining_year
BEFORE INSERT OR UPDATE OF joining_year ON public.staff
FOR EACH ROW EXECUTE FUNCTION public.validate_staff_joining_year();

CREATE OR REPLACE FUNCTION public.reorder_staff(
  p_category public.staff_category,
  p_staff_ids uuid[]
)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  expected_count integer;
BEGIN
  IF NOT public.has_any_role(
    ARRAY['admin', 'principal']::public.profile_role[]
  ) THEN
    RAISE EXCEPTION 'Insufficient role to reorder staff'
      USING ERRCODE = '42501';
  END IF;

  SELECT count(*)::integer
  INTO expected_count
  FROM public.staff
  WHERE category = p_category;

  IF p_staff_ids IS NULL OR cardinality(p_staff_ids) <> expected_count THEN
    RAISE EXCEPTION 'The staff order must include every member in the category';
  END IF;

  IF (
    SELECT count(DISTINCT requested.id)
    FROM unnest(p_staff_ids) AS requested(id)
  ) <> expected_count THEN
    RAISE EXCEPTION 'The staff order contains duplicate IDs';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM unnest(p_staff_ids) AS requested(id)
    LEFT JOIN public.staff AS staff
      ON staff.id = requested.id
      AND staff.category = p_category
    WHERE staff.id IS NULL
  ) THEN
    RAISE EXCEPTION 'The staff order contains an invalid category member';
  END IF;

  UPDATE public.staff AS staff
  SET display_order = requested.ordinality::integer
  FROM unnest(p_staff_ids) WITH ORDINALITY AS requested(id, ordinality)
  WHERE staff.id = requested.id
    AND staff.category = p_category;
END;
$$;

REVOKE ALL ON FUNCTION public.validate_staff_joining_year() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.reorder_staff(public.staff_category, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reorder_staff(public.staff_category, uuid[]) TO authenticated;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY avatars_public_read ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'avatars');
CREATE POLICY avatars_admin_principal_upload ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[])
);
CREATE POLICY avatars_admin_principal_update ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'avatars'
  AND public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[])
)
WITH CHECK (
  bucket_id = 'avatars'
  AND public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[])
);
CREATE POLICY avatars_admin_principal_delete ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'avatars'
  AND public.has_any_role(ARRAY['admin', 'principal']::public.profile_role[])
);
