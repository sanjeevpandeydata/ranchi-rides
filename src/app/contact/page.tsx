import Link from "next/link";
import { MessageCircle, MapPin, Clock, ArrowRight, Phone } from "lucide-react";
import { config } from "@/lib/config";
export const metadata = { title: "Contact us" };
export default function Contact() {
  const wa = config.isWhatsAppConfigured ? `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(`Hello ${config.businessName}! I have a question about renting a bike in Ranchi.`)}` : null;
  return (<div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
    <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Contact us</h1>
    <p className="mt-3 text-neutral-600">Need a bike right away? Contact us directly on WhatsApp or call our team — we reply instantly during business hours.</p>
    <div className="mt-8 space-y-4">
      {config.supportPhone && (
        <div className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-5">
          <Phone className="h-5 w-5 text-[#9ECB1E]" />
          <div>
            <h2 className="font-bold">Phone Call</h2>
            <p className="text-sm text-neutral-600">Immediate booking confirmation over call:</p>
            <a href={`tel:${config.supportPhone.replace(/[^0-9+]/g, "")}`} className="mt-1 inline-block font-bold text-black underline">Call {config.supportPhone} →</a>
          </div>
        </div>
      )}
      <div className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-5"><MessageCircle className="h-5 w-5 text-[#9ECB1E]" /><div><h2 className="font-bold">WhatsApp</h2>{wa ? <a href={wa} target="_blank" rel="noreferrer" className="font-semibold text-black underline">Chat with us on WhatsApp ({config.supportPhone || config.whatsappNumber}) →</a> : <p className="text-sm text-neutral-500">WhatsApp number is being set up — please check back soon.</p>}</div></div>
      <div className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-5"><MapPin className="h-5 w-5 text-[#9ECB1E]" /><div><h2 className="font-bold">Pickup Hubs in Ranchi</h2><p className="text-sm text-neutral-600">Ranchi Junction Railway Station · Lalpur Chowk · Birsa Munda Airport Hinoo · Kanke Road · Doorstep Delivery across Ranchi City</p></div></div>
      <div className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-5"><Clock className="h-5 w-5 text-[#9ECB1E]" /><div><h2 className="font-bold">Hours &amp; Response</h2><p className="text-sm text-neutral-600">Daily 7:00 AM – 10:00 PM IST. Delivery and pickup available 24x7 with prior advance confirmation.</p></div></div>
    </div>
    <div className="mt-10 border-t border-black/10 pt-8">
      <Link href="/bikes" className="inline-flex items-center gap-2 rounded-full bg-[#0C0C0D] px-6 py-3 text-sm font-bold text-white hover:bg-black">Browse the fleet <ArrowRight className="h-4 w-4" /></Link>
    </div>
  </div>);
}
