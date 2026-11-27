# Changelog — Ranchi Rides

## 2026-11-23 — Premium audit + polish pass
- Typography: every page heading is now Playfair Display serif (was sans on
  /bikes, /book, /about, /contact, /faq, /terms, /privacy, /cancellation,
  /admin/login and the detail-page "Rental policies" heading).
- FAQ accordions (home + /faq): native disclosure triangles replaced with a
  dark pill "+" that rotates to "×" when open.
- Bike detail: the no-WebGL fallback no longer repeats the main photo — it
  is a quiet dark panel ("3D preview unavailable on this device"). The
  "Stylised 3D preview" caption now lives inside the showcase component so
  it only appears with the live viewer. Wide-canvas camera pulled back
  slightly (z 3.4 → 3.6) so the turntable ring is no longer cropped.
- Copy: dev wording removed from customer-facing pages ("checked on the
  server", "stored with your booking", Supabase Auth / Row Level Security in
  the privacy policy, "never block a bike permanently"); repeated disclaimers
  trimmed (hero "No payment gateway" line, search-widget rounding note,
  duplicate "Pending" note on the booking form). Contact intro no longer
  promises WhatsApp replies while the number is unconfigured.
- Short pages: main min-height 70vh → 60vh and closing lines/CTAs added
  (About, Contact, FAQ, Terms, Privacy, Cancellation) to shrink the empty
  band above the footer. Admin login is now vertically centred (admin
  layout content column made a flex column so the login can stretch).
- Home: category tiles now show real fleet counts from the seed fleet
  (Scooters 4, Commuters 2, Cruisers 2, Sports 3, Adventure 1). Hero
  eyebrow no longer wraps to two lines on mobile. Booking rental-type
  pills no longer wrap mid-price on mobile.
- preview.html: card photos are now local files (public/images/preview-*.jpg)
  — remote Pexels/Unsplash images failed to load from file://; search
  button no longer stretches into a tall oval; hero copy matches the site;
  "Why ride with us" cards now have the lime icons.
- No prices, bike data, business details or booking/WhatsApp flow changed.
  Verified: 15/15 tests, tsc clean, production build passes; all 11 pages
  re-screenshotted desktop + mobile with zero horizontal overflow.

## 2026-11-23 — Rebrand + 3D (from Patna / RidePatna)
- Rebranded from RidePatna (Patna, Bihar) to **Ranchi Rides (Ranchi, Jharkhand)**.
  Every occurrence was changed: business name, city, state, registration
  prefix JH01 (was BR01), domain ranchirides.in (was ridepatna.in),
  Netlify URL ranchi-rides.netlify.app, admin email admin@ranchirides.in,
  booking-code prefix RR- (was RP-), package name ranchi-rides.
  Note for grep checks: this file is the only place that still mentions
  the old Patna / RidePatna names, to record the rebrand.
- Photos fixed (all visually verified 2026-11-23): scooters are now real
  Vespa-style scooters (Pexels), cruisers are real classic cruisers,
  commuters are plain upright bikes, sports are real sport/naked bikes.
  Each of the 12 demo bikes has a distinct photo. Stock photos are for
  the demo fleet only — replace with photos of the actual bikes before launch.
- 3D added: procedural Three.js motorcycle (`src/components/Bike3D.tsx`)
  with a drag-to-spin showcase (`BikeShowcase3D.tsx`), live colour
  swatches, reduced-motion and WebGL-fallback support. Used in the home
  hero, in a full "Experience it in 3D" section, and on bike detail pages.
  Bike cards now have a subtle mouse-move 3D tilt.
