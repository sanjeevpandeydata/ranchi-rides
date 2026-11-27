# Deploy on Netlify — Ranchi Rides

This project is Netlify-ready. `netlify.toml` in the project root already
sets the build command, Node 20, and the official Next.js Runtime plugin.

> **Do not use Netlify Drop (drag-and-drop a zip).** This is a Next.js app
> with server routes (`/api/*`), SSR pages and middleware. Drop only serves
> static files, so bookings and `/admin` would break. Use Option A or B below.

## Option A — Git import (recommended, auto-deploys on every push)

1. Push this folder to GitHub / GitLab / Bitbucket.
2. Netlify → **Add new site → Import an existing project** → pick the repo.
3. Netlify reads `netlify.toml`, so Build command is `npm run build` and
   Publish directory is `.next`. Leave them as detected — do not change
   Publish to `out` (that is only for `next export`, which this app does not use).
4. **Site settings → Environment variables** — add every variable from
   `.env.example` (same names, your real values):
   - `NEXT_PUBLIC_BUSINESS_NAME`, `NEXT_PUBLIC_BUSINESS_CITY`,
     `NEXT_PUBLIC_BUSINESS_TAGLINE`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` — e.g. `919876543210`, no `+`, no spaces
   - `NEXT_PUBLIC_SUPPORT_PHONE`, `NEXT_PUBLIC_SUPPORT_EMAIL` (optional)
   - `NEXT_PUBLIC_SITE_URL` — set to your Netlify URL after the first deploy,
     e.g. `https://ranchi-rides.netlify.app`, then redeploy
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` — **server-only**, never `NEXT_PUBLIC_`,
     never commit it. Mark it as a secret / sensitive variable in Netlify.
5. **Deploy site.** Verify `/`, `/bikes`, a bike detail page, `/admin/login`.
6. Set up Supabase first if you have not already (see `README.md`):
   run `supabase/migrations/0001_init.sql` then `0002_rls.sql` in the
   Supabase SQL Editor, create a public `bike-images` Storage bucket,
   create an Auth user and a `profiles` row with role `admin`.

## Option B — Netlify CLI (no Git needed)

```bash
npm install -g netlify-cli
netlify login
netlify init        # link this folder to a new/existing Netlify site
netlify env:set NEXT_PUBLIC_WHATSAPP_NUMBER 919876543210
# …repeat netlify env:set for every variable in .env.example…
netlify deploy --build --prod
```

## Custom domain

Netlify → **Domain management → Add a domain** (e.g. `ranchirides.in`),
add the DNS records Netlify shows, wait for the automatic TLS certificate,
then set `NEXT_PUBLIC_SITE_URL=https://ranchirides.in` in Netlify env vars
and redeploy. In Supabase → Authentication → URL Configuration, set the
Site URL to the same production URL and add it under Redirect URLs.

## After deploy — checklist

- [ ] Site loads without the demo-mode banner (means Supabase + WhatsApp are set)
- [ ] A test booking creates a `pending` booking in `/admin` and opens WhatsApp
- [ ] `seed.dev.sql` was **not** run on production
- [ ] Admin login works; service-role key is only in Netlify env vars
- [ ] See `DEPLOYMENT.md` for the full production security checklist
