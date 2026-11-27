import { getServerSupabase } from "./supabase/server";
export type AdminProfile = { id: string; full_name: string | null; role: "admin" | "staff" };
/** Returns the signed-in admin/staff profile, or null. Used by /admin guards and admin APIs. */
export async function getAdminProfile(): Promise<AdminProfile | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("id, full_name, role").eq("id", user.id).single();
  if (!data || (data.role !== "admin" && data.role !== "staff")) return null;
  return data as AdminProfile;
}
