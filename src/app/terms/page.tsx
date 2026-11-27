import Link from "next/link";
export const metadata = { title: "Rental terms & conditions" };
export default function Terms() { return (<div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
  <h1 className="font-serif text-3xl font-semibold tracking-tight">Rental terms &amp; conditions</h1>
  <div className="mt-6 space-y-4 text-sm leading-relaxed text-neutral-700">
  <p>1. <strong>Eligibility.</strong> The rider must hold a valid driving licence for the vehicle class and present it at pickup. The bike is handed over only to the named customer.</p>
  <p>2. <strong>Booking &amp; confirmation.</strong> A booking request is <strong>pending</strong> until our team confirms it on WhatsApp. Sending the WhatsApp message does not confirm the booking.</p>
  <p>3. <strong>Pricing.</strong> Hourly rentals are billed per started hour (minimum 1 hour). Daily rentals are billed per started day (minimum 1 day). The rental charge and security deposit are shown separately; the price agreed at confirmation is the price you pay.</p>
  <p>4. <strong>Deposit.</strong> The security deposit is refundable after the bike is returned in the same condition, subject to deductions for damage, loss, late return or unpaid charges.</p>
  <p>5. <strong>Use.</strong> The bike must not be used for racing, off-road riding beyond its class, subletting, or by any rider other than the named customer. Fuel is the rider&apos;s responsibility unless agreed otherwise.</p>
  <p>6. <strong>Damage &amp; loss.</strong> Any damage, accident or theft must be reported immediately. Repair costs may be adjusted against the deposit; the customer is liable for costs beyond the deposit where applicable under Indian law.</p>
  <p>7. <strong>Late return.</strong> Late returns are charged at the applicable hourly/daily rate. Please inform us in advance if you need an extension.</p>
  <p>8. <strong>Governing law.</strong> These terms are governed by the laws of India; disputes fall under the jurisdiction of Ranchi, Jharkhand.</p>
  </div>
  <p className="mt-10 border-t border-black/10 pt-6 text-sm text-neutral-600">Questions about these terms? <Link href="/contact" className="font-semibold text-black underline">Contact us →</Link></p>
  </div>); }
