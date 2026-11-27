import type { Metadata } from "next";
import Link from "next/link";
import { Compass, ShieldCheck, MapPin, ArrowRight, MessageCircle } from "lucide-react";
import RanchiRoadTrips from "@/components/RanchiRoadTrips";
import { config } from "@/lib/config";

export const metadata: Metadata = {
  title: "Explore Ranchi Curated Motorcycle Road Trips | Ranchi Rides",
  description:
    "Discover Jharkhand's best motorcycle routes: Patratu Valley S-curves, Hundru & Jonha Waterfalls, Netarhat Highland Plateau, and Dassam Falls. Pair every road with the ideal rental bike.",
  openGraph: {
    title: "Curated Ranchi Motorcycle Road Trips | Ranchi Rides",
    description:
      "Ride the iconic Patratu Valley hairpin curves, Hundru Falls, and Netarhat on well-maintained Royal Enfields, KTMs, and street bikes.",
    type: "website",
  },
};

export default function RoutesPage() {
  const wa = config.isWhatsAppConfigured
    ? `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(
        `Hello ${config.businessName}! I'm looking to plan a weekend motorcycle road trip around Ranchi. Could you suggest bike availability?`
      )}`
    : "/contact";

  return (
    <div className="bg-[#FAF9F6]">
      {/* Top Hero Breadcrumb Banner */}
      <section className="border-b border-black/10 bg-[#0C0C0D] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <nav className="flex items-center gap-2 text-xs text-neutral-400">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#C6F135]">Road Trips</span>
          </nav>

          <div className="mt-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C6F135]/40 bg-[#C6F135]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C6F135]">
              <Compass className="h-3.5 w-3.5" />
              <span>Jharkhand Motorcycle Touring Guide</span>
            </div>
            <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Curated Road Trips From Ranchi
            </h1>
            <p className="mt-4 text-base leading-relaxed text-neutral-300">
              Jharkhand is blessed with smooth 4-lane ring roads, dramatic river gorges, and 
              legendary ghat roads with sweeping hairpin turns. Whether you have 3 hours for an afternoon 
              sprint or a full weekend to summit the Netarhat Plateau, we have mapped out the route and 
              picked the perfect machine for you.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Routes Component */}
      <RanchiRoadTrips />

      {/* Road Trip FAQs & Practical Tips */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <h2 className="font-serif text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
          Rider&apos;s Highway Guide &amp; FAQs
        </h2>
        <div className="mt-8 space-y-4">
          {[
            {
              q: "What documents do I need to ride out of Ranchi city to Patratu or Netarhat?",
              a: "You must carry your original Driving Licence (DL). Our rental bikes come with active commercial registration, valid insurance, and PUC certificates. You are fully legal to ride anywhere across Jharkhand.",
            },
            {
              q: "Are fuel stations readily available on the Patratu Valley and Netarhat routes?",
              a: "Yes. The Kanke Road and Patratu stretch have regular petrol pumps (Indian Oil / BPCL) every 5-8 km. For the longer Netarhat tour, fill your tank at Lohardaga before starting the mountain ascent.",
            },
            {
              q: "Can I rent extra helmets and luggage bags for long road trips?",
              a: "Yes! Every rental includes a sanitized ISI-certified rider helmet. We also offer pillion helmets, touring bungee cords, and waterproof saddlebags upon request when confirming on WhatsApp.",
            },
            {
              q: "What if the bike gets a puncture or breakdown in Patratu Valley?",
              a: "Ranchi Rides provides dedicated roadside assistance along the Patratu Valley and Ranchi Ring Road corridors. If an unforeseen mechanical issue occurs, our team dispatches a mechanic or backup vehicle.",
            },
          ].map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-black/10 bg-white p-5 transition hover:border-black/20"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-neutral-900">
                {item.q}
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                {item.a}
              </p>
            </details>
          ))}
        </div>

        {/* Bottom CTA Card */}
        <div className="mt-14 overflow-hidden rounded-3xl bg-[#0C0C0D] p-8 text-white sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C6F135]">
                <ShieldCheck className="h-4 w-4" /> Ready for the open road?
              </span>
              <h3 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">
                Book Your Road Trip Machine
              </h3>
              <p className="mt-1 text-sm text-neutral-400">
                Pick your dates, select your bike, and receive instant confirmation on WhatsApp.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/bikes"
                className="inline-flex items-center gap-2 rounded-full bg-[#C6F135] px-6 py-3 text-sm font-bold text-black transition hover:brightness-95"
              >
                Browse Fleet <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4 text-[#C6F135]" />
                Ask on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
