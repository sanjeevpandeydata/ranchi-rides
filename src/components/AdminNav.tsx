"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Bike, CalendarCheck, Users, Wrench, BarChart3, LogOut } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { config } from "@/lib/config";
const LINKS = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/bikes", label: "Bikes", Icon: Bike },
  { href: "/admin/bookings", label: "Bookings", Icon: CalendarCheck },
  { href: "/admin/customers", label: "Customers", Icon: Users },
  { href: "/admin/maintenance", label: "Maintenance", Icon: Wrench },
  { href: "/admin/reports", label: "Reports", Icon: BarChart3 },
];
export default function AdminNav() {
  const pathname = usePathname(); const router = useRouter();
  // No sidebar on the login page — staff see only the sign-in form.
  if (pathname === "/admin/login") return null;
  const logout = async () => { const s = getBrowserSupabase(); if (s) await s.auth.signOut(); router.push("/admin/login"); router.refresh(); };
  return (
    <aside className="w-full shrink-0 bg-[#0C0C0D] text-neutral-300 lg:min-h-screen lg:w-60">
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/admin" className="text-lg font-extrabold text-white">{config.businessName} <span className="text-xs font-semibold text-[#C6F135]">Admin</span></Link>
        <button onClick={logout} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold hover:bg-white/10" title="Sign out"><LogOut className="h-4 w-4" /> Sign out</button>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:overflow-visible" aria-label="Admin">
        {LINKS.map(({ href, label, Icon }) => (
          <Link key={href} href={href} className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium ${pathname === href ? "bg-white/10 text-white" : "hover:bg-white/5"}`}><Icon className="h-4 w-4" />{label}</Link>
        ))}
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/5">← View website</Link>
      </nav>
    </aside>
  );
}
