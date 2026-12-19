ALTER TABLE public.staff
ADD COLUMN IF NOT EXISTS previous_experience integer NOT NULL DEFAULT 0
  CHECK (previous_experience BETWEEN 0 AND 80);
