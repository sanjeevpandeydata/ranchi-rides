import Link from "next/link";
import { Bike, MapPin, MessageCircle, Phone } from "lucide-react";
import { config } from "@/lib/config";
export default function Footer() {
  const wa = config.isWhatsAppConfigured ? `https://wa.me/${config.whatsappNumber}` : "/contact";
  return (
    <footer className="bg-[#0C0C0D] text-neutral-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-xl font-extrabold text-white"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#C6F135] text-black"><Bike className="h-5 w-5" /></span>{config.businessName}</div>
          <p className="mt-4 text-sm leading-relaxed">Daily &amp; Monthly motorcycle and scooter rentals in {config.businessCity}. 12 verified bikes, transparent INR rates, and instant WhatsApp booking.</p>
        </div>
        <div><h3 className="font-semibold text-white">Explore</h3><ul className="mt-4 space-y-2 text-sm">
          {[["/bikes","Browse bikes"],["/routes","Road trips"],["/calculator","Trip estimator"],["/about","About us"],["/faq","FAQ"],["/contact","Contact"]].map(([h,l]) => <li key={h}><Link className="hover:text-[#C6F135]" href={h}>{l}</Link></li>)}
        </ul></div>
        <div><h3 className="font-semibold text-white">Policies</h3><ul className="mt-4 space-y-2 text-sm">
          {[["/terms","Rental terms"],["/cancellation","Cancellation policy"],["/privacy","Privacy policy"]].map(([h,l]) => <li key={h}><Link className="hover:text-[#C6F135]" href={h}>{l}</Link></li>)}
        </ul></div>
        <div><h3 className="font-semibold text-white">Contact &amp; Hubs</h3>
          <p className="mt-4 flex items-start gap-2 text-sm"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" />{config.businessCity}, India</p>
          {config.supportPhone && (
            <p className="mt-2 flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 shrink-0 text-[#C6F135]" />
              <a href={`tel:${config.supportPhone.replace(/[^0-9+]/g, "")}`} className="hover:text-[#C6F135] font-semibold text-white">{config.supportPhone}</a>
            </p>
          )}
          <a href={wa} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white"><MessageCircle className="h-4 w-4 fill-white" /> WhatsApp Us</a>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-neutral-500">© {new Date().getFullYear()} {config.businessName} · {config.businessCity} · Contact: {config.supportPhone || "8004994568"} · Prices in INR (₹).</div>
    </footer>
  );
}
