# Adarsh School Website — Teammate Handover Notes

**Last updated:** December 19, 2026  
**Project directory:** `Adarsh-Website/`

This document summarizes the fixes and features completed so far and the exact steps remaining before launch.

---

## 1. What Was Completed

### A. Build, Startup & Next.js 16 Rendering Fixes
- **Fixed invalid JSON in translation files:** Removed an extra trailing `}` in `messages/en.json`, `messages/gu.json`, and `messages/hi.json` that broke `tsc --noEmit` and `next build`.
- **Fixed Next.js 16 `instant-unrendered-segment` error on `/admin`:** Added `export const instant = false` to `app/admin/(protected)/page.tsx` and `app/admin/(protected)/layout.tsx` so auth-gated redirects/setup views do not trigger Next.js partial-prefetching errors.
- **Fixed `Date.now()` prerender error on `/admin/team/new`:** Added `await connection()` from `"next/server"` in `app/admin/(protected)/team/new/page.tsx`, `app/admin/(protected)/team/[id]/page.tsx`, and `app/admin/(protected)/team/page.tsx`.
- **Guarded Server Component cookie writes:** Wrapped `cookieStore.set(...)` in `try/catch` inside `lib/supabase/server.ts`.
- **Fixed `/en/about` runtime crash (`TypeError: Cannot read properties of undefined (reading 'trim')`):** Added null-safe `?.trim()` checks in `app/[locale]/about/page.tsx` (both `generateMetadata` and `AboutPageContent`) and `app/[locale]/classes/page.tsx`.

### B. Feature Work (Per Handover Guide Section 15)
- **Added optional `previous_experience` field for staff:**
  - New migration: `supabase/migrations/20261218000000_staff_previous_experience.sql` (`previous_experience integer NOT NULL DEFAULT 0 CHECK (previous_experience BETWEEN 0 AND 80)`).
  - Updated `types/database.ts`, `types/index.ts`, `lib/staff.ts` (and `lib/staff.test.ts`), `lib/admin/team-schema.ts`, `components/admin/team/staff-form.tsx`, `app/admin/(protected)/team/page.tsx`, `app/admin/(protected)/team/[id]/page.tsx`, `app/admin/team/actions.ts`, and `lib/data/live.ts`.
  - Total displayed experience = years at school + `previous_experience`; `students_taught` continues to be calculated from years at the school only.
  - Includes a `42703` / `PGRST204` fallback in `getPeople` and `saveStaffAction` so the app keeps working even before the new migration is pushed to Supabase.
- **"Our Team" naming:** Confirmed `messages/en.json`, `messages/gu.json`, and `messages/hi.json` already label the public navbar link, banner, and metadata as **Our Team** (`અમારી ટીમ` / `हमारी टीम`).

### C. Security, i18n, and UI Bug Fixes
- **HTTP(S)-only URL validation:** Added shared helpers/schemas in `lib/url.ts` (with unit tests in `lib/url.test.ts`) and applied them across admin actions (`settings`, `events`, `classes`, `community`, `posts`) and public renderers (`MapEmbed`, `NoticeTicker`, `notices/page.tsx`, `classes-explorer.tsx`) to block `javascript:` / `data:` URLs.
- **Teacher post edit authorization & UUID validation:** Enforced `draft`/`pending` status checks for `teacher` edits in `app/admin/posts/actions.ts` and `app/admin/(protected)/posts/[id]/edit/page.tsx`, and added UUID validation on `id` to return `404` instead of `500`.
- **Admin form & query fixes:**
  - Added `?? ""` fallbacks for `motto`, `vision`, and `mission` in `app/admin/settings/actions.ts`.
  - Normalized timezone-less `datetime-local` event dates as UTC in `app/admin/events/actions.ts`.
  - Escaped `ILIKE` wildcards (`\`, `%`, `_`) in `app/admin/(protected)/posts/page.tsx`.
  - Added `media_uploading` guard in `savePostAction` (`app/admin/posts/actions.ts`).
  - Trimmed `NEXT_PUBLIC_SUPABASE_URL` in `staffPhotoObjectFromPublicUrl` (`app/admin/team/actions.ts`).
  - Replaced live Supabase URL/key in `.env.example` with placeholders.
- **Public site, i18n & dark mode fixes:**
  - Switched `components/cards/class-card.tsx` from `<a>` to localized `Link` from `@/i18n/navigation`.
  - Removed `locale === "en"` gates on translated `site_settings` in `app/[locale]/page.tsx` and `app/[locale]/about/page.tsx`, and updated the About page Principal quote to use `principal.bio?.trim() || t("principal.message")`.
  - Translated `trust_name` in `getSiteSettings()` (`lib/data/live.ts`) and switched `app/[locale]/classes/page.tsx` banner to use `site_settings`.
  - Fixed in-place object mutation in `mergeTranslationValues` (`lib/i18n/content.ts`).
  - Added `/person-placeholder.svg` and `/school-placeholder.svg` fallbacks for empty `photo_url` / `cover_url` values and `"en-IN"` `toLocaleString` formatting.
  - Fixed dark-mode text contrast on the hero `"Explore Classes"` CTA button (`components/sections/home-hero.tsx`).

### D. Verification Status
- `tsc --noEmit`: passed (0 errors)
- `eslint . --max-warnings 0`: passed (0 errors, 0 warnings)
- `npm run test:unit`: passed (4 test files, 15 tests)
- `npm run build`: passed before the final `await connection()` edit (re-run `npm run build` after pulling/before deploying)
- Live browser checks: `/en`, `/gu`, `/hi`, `/en/teachers`, `/en/about` verified with 0 console errors and 0 horizontal overflow at `360x800`, `768x1024`, and `1280x800`; `/admin/login` → `/admin` login verified.

---

## 2. What Needs to Be Done Next

### Step 1: Push Database Migrations & Verify Storage Buckets
The new migration `supabase/migrations/20261218000000_staff_previous_experience.sql` has **not** been pushed to the remote Supabase project yet (`supabase/.temp/project-ref` is not linked).

**Option A — Supabase Dashboard (fastest):**
1. Open **Supabase Dashboard → SQL Editor**.
2. Run:
   ```sql
   ALTER TABLE public.staff
   ADD COLUMN IF NOT EXISTS previous_experience integer NOT NULL DEFAULT 0
     CHECK (previous_experience BETWEEN 0 AND 80);
   ```

**Option B — Supabase CLI (from `Adarsh-Website/`):**
```powershell
.\node_modules\.bin\supabase.cmd login
.\node_modules\.bin\supabase.cmd link --project-ref <YOUR_PROJECT_REF>
.\node_modules\.bin\supabase.cmd db push
```
Also confirm in **Supabase Dashboard → Storage** that all 4 buckets exist: `avatars`, `covers`, `gallery`, and `documents`.

### Step 2: Fill Remaining Environment Variables
In `Adarsh-Website/.env` (and `.env.local` / Vercel project settings), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL` are set, while the following are still empty:
- `SUPABASE_SERVICE_ROLE_KEY` — required for `/api/contact` enquiry storage and `npm run seed`.
- `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` — required for contact form email notifications.

### Step 3: Add Real School Content & Smoke-Test Admin Roles
- Optionally run `npm run seed` (after setting `SUPABASE_SERVICE_ROLE_KEY`) if you want sample data.
- Replace demo/placeholder photos, video, text, and `en`/`gu`/`hi` translations with the school's actual content via `/admin`.
- Complete the handover smoke tests:
  - Create a test blog post, staff entry (including `previous_experience`), and gallery album in `/admin`.
  - Test the `/contact` form end-to-end.
  - Test permissions for each role (`admin`, `principal`, `teacher`, `editor`).

### Step 4: Final Accessibility, Mobile & Performance Audit
- Run `npm run build && npm run start` and run **Lighthouse** in Chrome DevTools targeting **90+ on mobile**.
- Check Gujarati (`/gu`) and Hindi (`/hi`) typography and line heights on a real mobile device.
- *(Optional)* Review `PageBanner` heading/breadcrumb contrast in dark mode on `/en/about`.

### Step 5: Deploy to Production (Vercel)
1. Push the repository to GitHub and import into Vercel.
2. Add all production environment variables in Vercel (set `NEXT_PUBLIC_SITE_URL` to the live domain).
3. Add the production domain under **Supabase Dashboard → Authentication → URL Configuration**.
4. Run `supabase db push` against the production Supabase project (do **not** run `npm run seed` on production unless sample data is wanted).
5. Verify `/sitemap.xml` and `/robots.txt` on the live domain.
