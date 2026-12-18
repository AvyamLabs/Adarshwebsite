# Adarsh School Website

Next.js App Router website foundation for Adarsh School.

## Requirements

- Node.js 20 or newer
- npm

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Scripts

- `npm run dev` - start the development server
- `npm run build` - create a production build
- `npm run start` - start the production server
- `npm run lint` - run ESLint
- `npm run seed` - load the database with sample content
- `npm run format` - format the workspace
- `npm run format:check` - check formatting

## Environment

Copy `.env.example` to `.env.local` and add the project credentials before using
Supabase, Resend, or production deployment features. Leave both public Supabase
variables blank to use fixture content; configuring only one is treated as an
error.

## Database

The Supabase schema and row-level security policies are in
`supabase/migrations`. With Docker running, start the local Supabase services
and apply the migration:

```bash
npm run db:start
npm run db:reset
```

Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
`SUPABASE_SERVICE_ROLE_KEY` in `.env.local` using the local values reported by
`npx supabase status`, then load the sample public content:

```bash
npm run seed
```

Stop the local services when finished with `npm run db:stop`.

The public pages read active staff, classes, notices, activities, gallery
images, testimonials, alumni, and site settings from Supabase when both public
Supabase variables are configured. Without them, the existing local fixtures
are used. Query or configuration errors from a configured database are surfaced
instead of silently switching back to fixture content.

The service-role key is for server-side scripts only; never expose it through a
`NEXT_PUBLIC_` variable or browser code. New Auth users receive the `teacher`
role by default. Local Supabase sign-up is disabled; disable public sign-up in
the hosted project's Auth settings as well, and have an administrator invite
staff accounts.

To bootstrap the first administrator, invite the account in Supabase Auth, then
promote its profile once from the SQL Editor:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@example.com');
```

Row-level security makes published/active content publicly readable. Admins
manage all records; principals manage staff and notices and review pending
posts; teachers manage their own draft or pending posts; editors manage notices,
gallery content, and events. Contact messages and audit logs are admin-only.
