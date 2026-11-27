import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck, IndianRupee, Clock, HelpCircle } from "lucide-react";
import TripCostCalculator from "@/components/TripCostCalculator";
import { config } from "@/lib/config";

export const metadata: Metadata = {
  title: "Trip Cost & Range Estimator | Ranchi Rides",
  description:
    "Calculate your motorcycle rental and petrol costs in Ranchi upfront. Honest, transparent pricing with zero hidden fees for Patratu Valley, Hundru Falls, and city rides.",
  openGraph: {
    title: "Trip Cost & Range Estimator | Ranchi Rides",
    description:
      "Plan your ride budget with real Ranchi petrol prices and bike mileage. See your rental, fuel, and refundable deposit breakdown before booking.",
    url: `${config.siteUrl}/calculator`,
  },
};

export default function CalculatorPage() {
  return (
    <div className="bg-[#0C0C0D] min-h-screen">
      {/* Top Breadcrumb Header */}
      <div className="border-b border-white/10 bg-[#121316]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>

          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <span>Ranchi Rides</span>
            <span>/</span>
            <span className="text-[#C6F135] font-medium">Trip Estimator</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Calculator Component */}
      <TripCostCalculator />

      {/* Pricing Transparency & FAQs */}
      <section className="border-t border-white/10 bg-[#101114] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-neutral-300">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C6F135]" />
              <span>No Hidden Fees Guarantee</span>
            </div>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Transparent Rental Policies
            </h2>
            <p className="mt-2 text-sm text-neutral-400">
              Everything you need to know about deposits, fuel policies, and billing terms.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {[
              {
                q: "How does the security deposit work?",
                a: "A 100% refundable security deposit (₹1,000 to ₹2,500 depending on bike tier) is collected at pickup. Upon return inspection, the full amount is immediately refunded via UPI directly to your bank account with zero delay.",
              },
              {
                q: "What is the fuel handover policy?",
                a: "We operate on a 'same-to-same' fuel policy. The fuel level is noted on the digital rental agreement at pickup. Return the bike with the same level, and you pay zero extra fuel charges. The fuel estimator above helps you budget your petrol spend.",
              },
              {
                q: "What if my trip takes longer than expected?",
                a: "Hourly rentals are billed by the hour (rounded up to the next full hour). Daily rentals run in 24-hour cycles. If you wish to extend your ride, simply send us a message on WhatsApp and we will extend your booking if available.",
              },
              {
                q: "Are helmets and accessories included?",
                a: "Every rental includes one complimentary ISI-certified rider helmet. Pillion helmets, mobile phone mounts, and riding gear can be added at pickup on request.",
              },
            ].map((faq, i) => (
              <div
                key={i}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-white/20"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <HelpCircle className="h-4 w-4 text-[#C6F135] shrink-0" />
                  <h4>{faq.q}</h4>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-neutral-400">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>

          {/* Bottom Trust Row */}
          <div className="mt-12 flex flex-wrap items-center justify-around gap-6 rounded-3xl border border-white/10 bg-[#14161b] p-6 text-center text-xs text-neutral-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#C6F135]" />
              <span>Instant UPI Deposit Refund</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#C6F135]" />
              <span>Complimentary Rider Helmet</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#C6F135]" />
              <span>24/7 Roadside Assistance in Ranchi</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#C6F135]" />
              <span>Zero Maintenance Surcharges</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
