# Ranchi Rides — Premium Bike & Scooter Rental, Ranchi, Jharkhand

A production-ready motorcycle/scooter rental website + admin platform for a
20–50 bike business in Ranchi, Jharkhand. Customers browse bikes, pick pickup /
return dates, and book via **WhatsApp click-to-chat**. Every booking is created
as **pending** and confirmed or rejected manually by an admin. No payment
gateway, no auto-confirmation, no fake reviews or statistics.

> **Business name is a placeholder:** set `NEXT_PUBLIC_BUSINESS_NAME` in
> `.env.local` (default `Ranchi Rides`). The WhatsApp number is **never**
> hardcoded — it comes only from `NEXT_PUBLIC_WHATSAPP_NUMBER`.

## Stack
Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 ·
Supabase (Postgres / Auth / Storage) · Zod · React Hook Form · lucide-react ·
Vitest · PWA manifest · Vercel-ready.

## Design
Deep charcoal `#0C0C0D` + warm white `#FAF9F6`, restrained electric-lime
accent `#C6F135` with muted gold touches, Plus Jakarta Sans + Inter,
rounded-2xl cards, generous whitespace. No fake stats, no fake testimonials
(the testimonials section is deliberately omitted — it appears only when
genuine customer data exists).

## Pricing policy (documented, server-enforced)
- **Hourly:** billable hours = `ceil(minutes / 60)`, minimum 1 hour. Any
  started hour is charged in full (2h 10m = 3 hours).
- **Daily:** billable days = `ceil(hours / 24)`, minimum 1 day.
- Rental charge and security deposit are always shown **separately**.
- The server recomputes the price from the bike's stored rates on submit and
  stores a snapshot (`price_per_unit`, `rental_amount`, `deposit_amount`,
  `total_amount`) on the booking. The price is never silently altered after
  submission.

## Availability (half-open intervals `[pickup, return)`)
A bike is available iff its status is `active`, no **confirmed / handed-over**
booking overlaps, and no maintenance block overlaps. **Pending bookings never
block availability.** A return at 10:00 and a pickup at 10:00 do not overlap.
Admin confirmation rechecks availability inside the request and the database
trigger `trg_booking_overlap` is the final guard against simultaneous
confirmations (plus an optimistic-lock `status =` check in the status API).

## WhatsApp flow
1. Customer picks a bike + dates → server validates + checks availability.
2. Customer enters name/phone → server creates a **pending** booking with a
   unique code (`RR-2026-XXXXXX`) and a server-computed price snapshot.
3. A prefilled message (ref, bike, pickup/return in IST, duration, rental
   price, deposit, name, phone) opens at
   `https://wa.me/<NUMBER>?text=<encoded>` — the customer must send it.
4. Admin sees the pending booking in `/admin/bookings`, rechecks
   availability, and confirms / rejects / cancels / hands over / completes it,
   with admin notes and one-tap WhatsApp reply links. History is recorded in
   `booking_status_history`.

## Quick start (local, no Supabase)
```bash
cp .env.example .env.local   # fill in values when you have them
npm install
npm run dev                  # http://localhost:3000
```
Without Supabase configured, the site runs on the **clearly-labelled
development sample fleet** (`src/lib/seed.ts`, 12 bikes) and bookings are
validated + priced but not persisted (the API returns `demoMode: true`).
Admin pages show setup banners and empty states — nothing crashes.

## Supabase setup
1. Create a project at https://supabase.com (region closest to India, e.g.
   Mumbai / Singapore). Copy the Project URL + anon key + service-role key
   into `.env.local` (see `.env.example`).
2. In the Supabase SQL Editor run, in order:
   `supabase/migrations/0001_init.sql` → `supabase/migrations/0002_rls.sql`
   → (development only) `supabase/seed.dev.sql`.
3. Storage: create a **public** bucket `bike-images` (bike photos) and, if
   KYC is ever added, a **private** bucket `kyc-documents`.
4. Restart `npm run dev` — the live fleet replaces the dev seed.

## Admin account setup
1. Supabase Dashboard → Authentication → Users → **Add user** (email +
   password, e.g. `admin@ranchirides.in`). Confirm the email if required.
2. In the SQL Editor, insert the matching profile (replace the UUID with the
   Auth user's id):
   ```sql
   insert into public.profiles (id, full_name, role)
   values ('<auth-user-uuid>', 'Admin Name', 'admin');
   ```
3. Sign in at `/admin/login`. Admin access is by that login only; the admin
   link is not shown to customers. Staff use role `staff`.

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build (tolerates missing Supabase env) |
| `npm run start` | Serve the production build |
| `npm test` | Vitest suite (pricing, availability, WhatsApp, status transitions) |
| `npm run lint` | ESLint |

## Project structure
```
src/app/            Customer pages (home, bikes, bikes/[id], book/[id],
                    about, contact, terms, privacy, cancellation, faq)
                    + /admin (dashboard, bikes, bookings, customers,
                    maintenance, reports, login) + /api (bookings, bikes,
                    availability, admin/*)
src/components/     Navbar, Footer, BikeCard, SearchWidget, BikeGallery
                    (in bike detail page), BookingForm, BikeAvailability,
                    BikeForm, BookingActions, PaymentForm, MaintenanceForm,
                    Toast, AdminNav, SetupBanner
src/lib/            config, pricing, availability, whatsapp, validation,
                    format, rate-limit, seed (dev fleet), auth, bikes,
                    admin-data, supabase/{client,server,admin}
src/types/          Shared TypeScript types
supabase/           migrations/0001_init.sql, 0002_rls.sql, seed.dev.sql
tests/              pricing, availability, whatsapp, booking-status
public/             manifest.webmanifest, icons
```

## Security notes
- RLS is enabled on every table; anon may only read **active** bikes and
  their images. Customers/bookings/payments are never readable by anon.
- Anonymous booking creation goes through `/api/bookings`, which uses the
  service-role key **server-side only** and is rate-limited (10/min/IP).
- All inputs are validated with Zod; phone numbers are normalised to `+91…`.
- Admin routes are guarded by middleware (session cookie) **and** by
  `getAdminProfile()` (role check) in every admin page and API.
- Uploads are validated server-side (JPEG/PNG/WebP, ≤ 5 MB).
- See `DEPLOYMENT.md` for the production security checklist.

## 3D showcase
- Home hero + "Experience it in 3D" section + bike detail pages use a
  procedural Three.js motorcycle (`src/components/Bike3D.tsx`,
  `BikeShowcase3D.tsx`, loaded with `next/dynamic` via the client wrapper
  `BikeShowcase3DWrapper.tsx`). Drag to spin, colour swatches recolour
  the tank live (Lime / Orange / Gold / Red / Charcoal). It respects
  `prefers-reduced-motion`, shows a photo fallback if WebGL is unavailable,
  and is labelled as a stylised preview, not a photo of the exact bike.
  Bike cards have a subtle mouse-move tilt (disabled on touch /
  reduced-motion). No post-processing, `dpr: [1, 1.75]`.

## i18n
All user-facing copy is in English, centralised in components/pages (no
hardcoded strings scattered in utilities), so a Hindi locale can be added
later behind a dictionary without touching pricing/availability logic.
