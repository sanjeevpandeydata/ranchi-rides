import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { config } from "@/lib/config";
export const metadata = { title: "About us" };
export default function About() {
  return (<div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
    <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">About {config.businessName}</h1>
    <p className="mt-4 leading-relaxed text-neutral-700">{config.businessName} is a motorcycle and scooter rental business based in {config.businessCity}. We keep a focused fleet of well-maintained bikes for city rides, daily errands and weekend trips — rented by the hour or by the day, with clear INR pricing and a human confirming every booking.</p>
    <p className="mt-4 leading-relaxed text-neutral-700">We do not take online payments and we do not auto-confirm bookings. When you send a booking on WhatsApp, a member of our team checks the bike&apos;s availability and replies to confirm or suggest alternatives.</p>
    <h2 className="mt-8 font-serif text-2xl font-semibold">How we work</h2>
    <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed text-neutral-700"><li>Every bike is inspected and serviced on a schedule; bikes under maintenance are blocked from booking.</li><li>Prices and deposits are shown before you book — the price you see is the price you pay.</li><li>Your phone number is used only to manage your booking. See the privacy policy for details.</li></ul>
    <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-black/10 pt-8">
      <Link href="/bikes" className="inline-flex items-center gap-2 rounded-full bg-[#0C0C0D] px-6 py-3 text-sm font-bold text-white hover:bg-black">Browse bikes <ArrowRight className="h-4 w-4" /></Link>
      <Link href="/contact" className="text-sm font-semibold hover:underline">Questions? Contact us →</Link>
    </div>
  </div>);
}
