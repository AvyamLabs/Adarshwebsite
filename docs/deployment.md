# Deploying Adarsh School

## 1. Configure Supabase

Create or select the production Supabase project, then add its URL and publishable
key to the hosting provider as `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_ANON_KEY`. Keep `SUPABASE_SERVICE_ROLE_KEY` server-only;
never use a `NEXT_PUBLIC_` prefix for it.

Review the pending SQL migrations before applying them. In particular,
`20261215010000_demo_content_and_about_settings.sql` adds the editable About
content, tracks seeded demo records, and installs the admin-only demo cleanup
function. Apply migrations to the intended Supabase project before deploying
application code that uses those fields:

```powershell
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase migration list --linked
npx supabase db push --linked
```

The sample content is optional. To add it, run `npm run seed` from a trusted
environment that has `SUPABASE_SERVICE_ROLE_KEY` set. Do not expose that key to
the browser or commit it to source control.

## 2. Configure hosting

Import the repository into Vercel and set the variables from `.env.example` in
the relevant Production and Preview environments:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL` — the canonical HTTPS origin for the deployment
- `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and `CONTACT_TO_EMAIL` for contact
  form delivery

Use the real production domain for `NEXT_PUBLIC_SITE_URL`; the example's
localhost value is only for local development. Configure the production sender
domain with Resend before enabling contact email.

## 3. Verify and deploy

Run the project checks before deploying:

```powershell
npm ci
npm run lint
npm run test:unit
npx tsc --noEmit
npm run build
```

After deployment, verify the localized home, About, Teachers, Classes, Blog,
Notices, Gallery, Contact, and Privacy pages. Check `/sitemap.xml` and
`/robots.txt`, test contact submission, and sign in to `/admin` to verify
role-based access and media uploads. The admin **Demo content** page shows
remaining sample records and removes only records still marked as demo.
