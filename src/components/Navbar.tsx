"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bike, Menu, X, MessageCircle, Phone } from "lucide-react";
import { config } from "@/lib/config";
const LINKS = [
  { href: "/", label: "Home" },
  { href: "/bikes", label: "Bikes" },
  { href: "/routes", label: "Road Trips" },
  { href: "/calculator", label: "Cost Estimator" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];
export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const wa = config.isWhatsAppConfigured ? `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(`Hello ${config.businessName}! I need help with a bike rental in Ranchi.`)}` : "/contact";
  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-[#FAF9F6]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight text-xl">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#0C0C0D] text-[#C6F135]"><Bike className="h-5 w-5" /></span>
          {config.businessName}<span className="hidden text-xs font-semibold text-neutral-500 sm:inline">· Ranchi</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`rounded-full px-4 py-2 text-sm font-medium transition hover:bg-black/5 ${pathname === l.href ? "bg-black/5 text-black" : "text-neutral-600"}`}>{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {config.supportPhone && (
            <a
              href={`tel:${config.supportPhone.replace(/[^0-9+]/g, "")}`}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-3.5 py-1.5 text-xs font-bold text-neutral-800 transition hover:bg-black/5"
            >
              <Phone className="h-3.5 w-3.5 text-[#749b10]" />
              <span>{config.supportPhone}</span>
            </a>
          )}
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#20ba59] active:scale-95 sm:px-4 sm:py-2 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4 fill-white" />
            <span>WhatsApp</span>
          </a>
          <button
            className="rounded-full p-2 hover:bg-black/5 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-black/10 px-4 py-3 md:hidden space-y-1" aria-label="Mobile">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-black/5 ${
                pathname === l.href ? "bg-black/5 font-bold text-black" : "text-neutral-700"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {config.supportPhone && (
            <a
              href={`tel:${config.supportPhone.replace(/[^0-9+]/g, "")}`}
              className="flex items-center gap-2 rounded-xl bg-black/5 px-3 py-2.5 text-sm font-bold text-neutral-900"
            >
              <Phone className="h-4 w-4 text-[#749b10]" /> Call {config.supportPhone}
            </a>
          )}
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-xl bg-[#25D366]/10 px-3 py-2.5 text-sm font-bold text-[#1da851]"
          >
            <MessageCircle className="h-4 w-4 fill-current" /> Chat on WhatsApp
          </a>
        </nav>
      )}
    </header>
  );
}
