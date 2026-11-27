import Link from "next/link";
export const metadata = { title: "FAQ" };
const QA: [string, string][] = [
  ["How do I book a bike?", "Choose a bike, pick pickup and return times, fill in your details, and send the prefilled WhatsApp message. Your booking is pending until our team confirms it."],
  ["Do I pay online?", "No. There is no payment gateway on this site. Payment is arranged with our team on confirmation (cash / UPI as agreed)."],
  ["What documents do I need?", "A valid driving licence for the vehicle class, plus the phone number used for the booking."],
  ["How is the price calculated?", "Hourly: each started hour is charged (minimum 1 hour). Daily: each started day is charged (minimum 1 day). The deposit is shown separately and is refundable."],
  ["Can I extend my rental?", "Yes, if the bike is free — message us on WhatsApp before your return time. Extensions are charged at the normal rate."],
  ["What if the bike is not available?", "We will suggest the nearest alternative bike or dates. Pending requests don't hold a bike — only confirmed bookings and maintenance do."],
  ["How do I cancel?", "Message us on WhatsApp with your booking reference. See the cancellation policy page for refund handling."],
  ["Is the deposit refundable?", "Yes, after the bike is returned in the same condition, less any damage, loss or late-return charges per the rental terms."],
];
export default function Faq() { return (<div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
  <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Frequently asked questions</h1>
  <div className="mt-8 space-y-3">{QA.map(([q, a]) => (<details key={q} className="faq rounded-2xl border border-black/10 bg-white p-5"><summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">{q}</summary><p className="mt-2 text-sm leading-relaxed text-neutral-600">{a}</p></details>))}</div>
  <p className="mt-10 border-t border-black/10 pt-6 text-sm text-neutral-600">Still have a question? <Link href="/contact" className="font-semibold text-black underline">Contact us →</Link></p>
</div>); }
