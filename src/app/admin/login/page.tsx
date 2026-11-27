"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { config } from "@/lib/config";
import { useToast } from "@/components/Toast";
function LoginForm() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter(); const sp = useSearchParams(); const toast = useToast();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const supabase = getBrowserSupabase();
    if (!supabase) { toast("Supabase is not configured. See README.md for setup.", "error"); setLoading(false); return; }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { toast(error.message, "error"); setLoading(false); return; }
    router.push(sp.get("next") || "/admin"); router.refresh();
  };
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Admin login</h1>
      <p className="mt-1 text-sm text-neutral-600">Staff and admin accounts only. Customers book from the public site — there is no customer login.</p>
      {!config.isSupabaseConfigured && (
        <div className="mt-4 rounded-xl border border-black/10 bg-neutral-100 p-4 text-xs leading-relaxed text-neutral-500">
          Supabase is not connected yet. Add the keys in <code>.env.local</code>, run the migrations, then create an admin user in Supabase Auth with a matching <code>profiles</code> row (role <code>admin</code>) — see README.md.
        </div>
      )}
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-3xl border border-black/10 bg-white p-6">
        <label className="block"><span className="text-sm font-semibold">Email</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2.5 text-sm" /></label>
        <label className="block"><span className="text-sm font-semibold">Password</span><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2.5 text-sm" /></label>
        <button disabled={loading} className="w-full rounded-full bg-[#0C0C0D] py-3 text-sm font-bold text-white disabled:opacity-50">{loading ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}

export default function AdminLogin() {
  return (<Suspense fallback={<div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10"><p className="text-sm text-neutral-500">Loading…</p></div>}><LoginForm /></Suspense>);
}
