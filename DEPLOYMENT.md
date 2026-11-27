# Deployment guide — Ranchi Rides

## 1. Netlify deployment (primary — this project is Netlify-ready)

`netlify.toml` in the project root already sets the build command
(`npm run build`), publish directory (`.next`), Node 20, and the official
Next.js Runtime plugin (`@netlify/plugin-nextjs` 5.16.8, in devDependencies).
See also `NETLIFY.md` for the short version.

**Do not use Netlify Drop (drag-and-drop a zip).** This app uses server
routes (`/api/*`), SSR pages and middleware, so it needs the Next.js
Runtime. Drop only serves static files — bookings and `/admin` would break.

### Option A — Git import (recommended)
1. Push this folder to a Git repository (GitHub / GitLab / Bitbucket).
2. Netlify → **Add new site → Import an existing project** → pick the repo.
3. Netlify reads `netlify.toml`, so Build command is `npm run build` and
   Publish directory is `.next`. Leave them as detected — do not change
   Publish to `out` (that is only for `next export`, which this app does
   not use).
4. Add **all** variables from `.env.example` in Netlify → Site settings →
   Environment variables: `NEXT_PUBLIC_BUSINESS_NAME`,
   `NEXT_PUBLIC_BUSINESS_CITY`, `NEXT_PUBLIC_WHATSAPP_NUMBER`
   (e.g. `919876543210`, no `+`), `NEXT_PUBLIC_SITE_URL` (your Netlify URL,
   e.g. `https://ranchi-rides.netlify.app` — set after the first deploy, then
   redeploy), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY` (**server-only** — never expose it).
5. Deploy. Verify `/`, `/bikes`, a bike detail page, `/admin/login`.

### Option B — Netlify CLI (no Git needed)
```bash
npm install -g netlify-cli
netlify login
netlify init        # link this folder to a new/existing Netlify site
netlify env:set NEXT_PUBLIC_WHATSAPP_NUMBER 919876543210
# …repeat netlify env:set for every variable in .env.example…
netlify deploy --build --prod
```

## 2. Vercel deployment (alternative)
1. Push this folder to a Git repository.
2. In Vercel: **Add New → Project → Import** the repository.
3. Framework preset: **Next.js**. Build command `npm run build`, output
   directory: default (`.next`).
4. Add **all** variables from `.env.example` in Vercel → Project →
   Settings → Environment Variables (Production + Preview as needed).
5. Deploy. Verify `/`, `/bikes`, a bike detail page, `/admin/login`.

## 3. Custom domain
1. Netlify → **Domain management → Add a domain** (e.g. `ranchirides.in`),
   or Vercel → Project → Settings → Domains if you used Vercel.
2. At your DNS provider add the records your host shows (A / CNAME).
3. Wait for DNS + the automatic TLS certificate, then set
   `NEXT_PUBLIC_SITE_URL=https://ranchirides.in` and redeploy.
4. In Supabase → Authentication → URL Configuration, set the Site URL to
   the same production URL and add it under Redirect URLs.

## 4. Production security checklist
- [ ] Service-role key is set **only** in host env vars (Netlify/Vercel),
      never in the repo or in any `NEXT_PUBLIC_` variable.
- [ ] RLS policies from `0002_rls.sql` are applied; verify anon cannot read
      `customers` / `bookings` (try the Supabase API with the anon key).
- [ ] Admin user exists in Auth + `profiles` with role `admin`; no shared
      passwords; enable MFA in Supabase if available.
- [ ] `bike-images` bucket is public; `kyc-documents` (if used) is private.
- [ ] WhatsApp number is the real business number in
      `NEXT_PUBLIC_WHATSAPP_NUMBER`; test a full booking end-to-end.
- [ ] `seed.dev.sql` was **not** run on production.
- [ ] Supabase project has a backup / PITR plan; export bookings CSV
      regularly from `/admin/reports`.
- [ ] Review deployment protection / analytics as needed; keep
      dependencies updated (`npm audit`, Next.js security releases).
- [ ] Rate limiting: the built-in limiter is in-memory (single instance).
      For multi-instance production, move it to Upstash Redis / Netlify
      Blobs or Vercel KV behind the same `rateLimit()` interface in
      `src/lib/rate-limit.ts`.
