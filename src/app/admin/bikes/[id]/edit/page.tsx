import { redirect, notFound } from "next/navigation";
import { getAdminProfile } from "@/lib/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";
import BikeForm from "@/components/BikeForm";
import type { Bike } from "@/types";
export default async function EditBike({ params }: { params: Promise<{ id: string }> }) {
  const profile = await getAdminProfile();
  if (!profile) redirect("/admin/login");
  const s = getAdminSupabase();
  const { data } = await s!.from("bikes").select("*, bike_images(*)").eq("id", (await params).id).single();
  if (!data) notFound();
  const imgs = (data.bike_images as { image_url: string; is_primary: boolean }[]) || [];
  const bike = { ...(data as unknown as Bike), primary_image: imgs.find((i) => i.is_primary)?.image_url || imgs[0]?.image_url || null };
  return (<div><h1 className="text-2xl font-extrabold tracking-tight">Edit bike — {bike.name}</h1><div className="mt-6"><BikeForm bike={bike} /></div></div>);
}
