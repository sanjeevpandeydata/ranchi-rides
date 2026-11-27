import Link from "next/link";
export const metadata = { title: "Cancellation policy" };
export default function Cancellation() { return (<div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
  <h1 className="font-serif text-3xl font-semibold tracking-tight">Cancellation policy</h1>
  <div className="mt-6 space-y-4 text-sm leading-relaxed text-neutral-700">
  <p><strong>Before confirmation:</strong> a pending booking can be cancelled free of charge — just message us on WhatsApp with your booking reference.</p>
  <p><strong>After confirmation:</strong> please cancel as early as possible so the bike can be offered to another customer. Any advance payment made is handled as agreed at confirmation; the security deposit is refunded in full if the bike was never handed over.</p>
  <p><strong>After handover:</strong> the rental charge applies for the time used (rounded per the pricing policy). The deposit is refunded after inspection, less any damage or late-return charges.</p>
  <p><strong>Our cancellation:</strong> if a bike becomes unavailable (for example, unexpected maintenance), we will tell you promptly and offer an alternative bike or a full refund of any amount paid.</p>
  </div>
  <p className="mt-10 border-t border-black/10 pt-6 text-sm text-neutral-600">Questions about cancelling? <Link href="/contact" className="font-semibold text-black underline">Contact us →</Link></p>
  </div>); }
