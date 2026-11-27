import Link from "next/link";
export const metadata = { title: "Privacy policy" };
export default function Privacy() { return (<div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
  <h1 className="font-serif text-3xl font-semibold tracking-tight">Privacy policy</h1>
  <div className="mt-6 space-y-4 text-sm leading-relaxed text-neutral-700">
  <p>We collect only what a booking needs: your name, phone number, and optional email, plus the booking details (bike, dates, price). This data is used to manage your booking, contact you on WhatsApp, and keep booking records.</p>
  <p>Your phone number is visible only to our admin team — it is never published on the website and never sold or shared with third parties except where required by law.</p>
  <p>Only our admin team can access booking records. They are never published on this site, and anonymous visitors cannot see them.</p>
  <p>To ask for a copy or deletion of your data, contact us on WhatsApp from the Contact page.</p>
  </div>
  <p className="mt-10 border-t border-black/10 pt-6 text-sm text-neutral-600">Questions about your data? <Link href="/contact" className="font-semibold text-black underline">Contact us →</Link></p>
  </div>); }
