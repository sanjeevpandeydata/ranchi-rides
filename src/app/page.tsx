import Link from "next/link";
import { ShieldCheck, Clock, ArrowRight, MessageCircle, Bike as BikeIcon, IndianRupee, FileCheck, Sparkles } from "lucide-react";
import BikeCard from "@/components/BikeCard";
import SetupBanner from "@/components/SetupBanner";
import Hero3DExperience from "@/components/Hero3DExperienceWrapper";
import RanchiRoadTrips from "@/components/RanchiRoadTrips";
import TripCostCalculator from "@/components/TripCostCalculator";
import { getPublicBikes } from "@/lib/bikes";
import { config } from "@/lib/config";

export default async function Home() {
  const { bikes, fromSeed } = await getPublicBikes();
  const featured = bikes.slice(0, 6);
  const wa = config.isWhatsAppConfigured ? `https://wa.me/${config.whatsappNumber}` : "/contact";
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0C0C0D] text-white">
        {/* soft studio spotlights */}
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 45% at 78% 0%, rgba(198,241,53,0.10), transparent 65%), radial-gradient(ellipse 45% 55% at 8% 0%, rgba(255,255,255,0.07), transparent 60%)" }} />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col justify-center">
            <div className="inline-flex w-fit max-w-full flex-wrap items-center gap-1.5 rounded-full border border-[#C6F135]/40 bg-[#C6F135]/10 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#C6F135] backdrop-blur-md">
              <span className="flex h-2 w-2 shrink-0 rounded-full bg-[#C6F135] animate-pulse" />
              <span>Daily &amp; Monthly Bike Rentals</span>
              <span className="hidden sm:inline text-white/40">·</span>
              <span className="text-white/80">{config.businessCity}</span>
            </div>
            <h1 className="mt-4 font-serif text-[2.2rem] font-semibold leading-[1.08] tracking-tight xs:text-5xl sm:text-6xl lg:text-[4.2rem]">Your Ride.<br />Your City.<br /><span className="text-[#C6F135]">Your Freedom.</span></h1>
            <p className="mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-neutral-300">Well-maintained motorcycles and scooters for hire in Ranchi — daily &amp; monthly rentals. Pick your ride, choose your dates, and confirm directly on WhatsApp.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/bikes" className="inline-flex items-center gap-2 rounded-full bg-[#C6F135] px-6 py-3 text-sm font-bold text-black hover:brightness-95">Explore bikes <ArrowRight className="h-4 w-4" /></Link>
              <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[#C6F135]/60 px-6 py-3 text-sm font-semibold text-[#C6F135] hover:bg-white/10"><MessageCircle className="h-4 w-4" /> Chat on WhatsApp</a>
            </div>
            <p className="mt-5 text-xs sm:text-sm text-neutral-400">Manual confirmation on WhatsApp · No advance payment needed online</p>
          </div>
          <div className="relative">
            <Hero3DExperience />
          </div>
        </div>
      </section>

      {fromSeed && (
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
          <div className="rounded-2xl border border-[#9ECB1E]/30 bg-[#9ECB1E]/10 p-3.5 sm:p-4 text-xs sm:text-sm font-medium text-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 shrink-0 rounded-full bg-[#749b10] animate-pulse" />
              <span><strong>12 Bikes Available Now:</strong> Verified for Daily &amp; Monthly Rentals in Ranchi. Instant WhatsApp booking.</span>
            </div>
            <span className="text-neutral-600 text-[11px] sm:text-xs">Ranchi Junction · Lalpur · Airport · Doorstep Delivery</span>
          </div>
        </div>
      )}

      {/* Featured — real fleet bikes and real seed prices only */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4"><div><h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Popular Bikes for Rent</h2><p className="mt-2 text-neutral-600">Popular picks from the fleet — hourly and daily rates, deposit shown upfront.</p></div>
        <Link href="/bikes" className="hidden shrink-0 items-center gap-1 text-sm font-semibold hover:underline sm:inline-flex">View all <ArrowRight className="h-4 w-4" /></Link></div>
        {featured.length === 0 ? <p className="mt-8 rounded-2xl border border-dashed p-8 text-center text-neutral-500">No bikes are listed yet. Please check back soon.</p> : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{featured.map((b) => <BikeCard key={b.id} bike={b} />)}</div>)}
      </section>

      {/* Explore Ranchi — Curated Road Trips */}
      <RanchiRoadTrips />

      {/* Smart Trip Cost & Fuel Range Estimator */}
      <TripCostCalculator />

      {/* Why us */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Why ride with us</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {([
              [ShieldCheck, "Checked before every ride", "Each bike is inspected, serviced and cleaned before handover."],
              [IndianRupee, "Transparent INR pricing", "Hourly and daily rates plus deposit — shown before you book. No hidden charges."],
              [Clock, "Hourly or daily", "Rent for a few hours or several days. Billing rounds up to the next full hour or day — stated upfront."],
              [FileCheck, "Manual confirmation", "Every booking is reviewed by our team and confirmed on WhatsApp. Nothing is auto-confirmed."],
            ] as [typeof ShieldCheck, string, string][]).map(([Icon, title, text]) => { const I = Icon; return (
              <div key={title} className="rounded-2xl border border-black/10 p-6"><I className="h-7 w-7 text-[#9ECB1E]" /><h3 className="mt-4 font-bold">{title}</h3><p className="mt-1 text-sm leading-relaxed text-neutral-600">{text}</p></div>); })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">How rental works</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-4">
          {[["1", "Choose your bike", "Browse the fleet and pick a bike that fits your trip."], ["2", "Pick dates & times", "Select pickup and return date/time. We check the bike's availability for your dates."], ["3", "Send on WhatsApp", "Enter your details and send the prefilled booking message to us."], ["4", "We confirm", "Our team reviews availability and confirms or declines on WhatsApp."]].map(([n, t, d]) => (
            <li key={n} className="rounded-2xl bg-[#0C0C0D] p-6 text-white"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#C6F135] font-extrabold text-black">{n}</span><h3 className="mt-4 font-bold">{t}</h3><p className="mt-1 text-sm text-neutral-300">{d}</p></li>))}
        </ol>
      </section>

      {/* Categories */}
      <section className="bg-white"><div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Rental categories</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {[["Scooters", "Easy city rides", "scooter"], ["Commuters", "Everyday value", "commuter"], ["Cruisers", "Classic comfort", "cruiser"], ["Sports", "Quick & fun", "sports"], ["Adventure", "Longer escapes", "adventure"]].map(([label, sub, cat]) => {
            const n = bikes.filter((b) => b.category === cat).length;
            return (
            <Link key={cat} href={`/bikes?category=${cat}`} className="rounded-2xl border border-black/10 p-6 transition hover:-translate-y-0.5 hover:shadow-md"><BikeIcon className="h-6 w-6" /><h3 className="mt-3 font-bold">{label}</h3><p className="text-sm text-neutral-500">{sub} · {n} {n === 1 ? "bike" : "bikes"}</p></Link>); })}
        </div>
      </div></section>

      {/* FAQ preview */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
        <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Frequently asked questions</h2>
        <div className="mt-6 space-y-3">
          {[["How do I book a bike?", "Choose a bike, pick pickup and return times, fill in your details, and send the prefilled WhatsApp message. We confirm manually — your booking stays pending until we reply."], ["Do I pay online?", "No. There is no payment gateway. Payment is arranged with our team on confirmation (cash / UPI as agreed)."], ["What documents do I need?", "A valid driving licence. Please bring it to pickup along with the phone number used for the booking."], ["Can I cancel?", "Yes — see the cancellation policy page for timelines and deposit handling."]].map(([q, a]) => (
            <details key={q} className="faq rounded-2xl border border-black/10 bg-white p-5"><summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">{q}</summary><p className="mt-2 text-sm leading-relaxed text-neutral-600">{a}</p></details>))}
        </div>
        <p className="mt-4 text-sm"><Link href="/faq" className="font-semibold underline">See all FAQs →</Link></p>
      </section>

      {/* CTA */}
      <section className="bg-[#0C0C0D] text-white"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
        <div><h2 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">Ready to ride Ranchi?</h2><p className="mt-1 text-sm text-neutral-400">Browse the fleet and send your booking on WhatsApp — we confirm every request by hand.</p></div>
        <Link href="/bikes" className="inline-flex items-center gap-2 rounded-full bg-[#C6F135] px-6 py-3 text-sm font-bold text-black hover:brightness-95">Browse bikes <ArrowRight className="h-4 w-4" /></Link>
      </div></section>
    </div>
  );
}
