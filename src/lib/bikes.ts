import { getServerSupabase } from "./supabase/server";
import { DEV_FLEET } from "./seed";
import type { Bike } from "@/types";
export async function getPublicBikes(): Promise<{ bikes: Bike[]; fromSeed: boolean }> {
  const supabase = await getServerSupabase();
  if (!supabase) return { bikes: DEV_FLEET, fromSeed: true };
  const { data, error } = await supabase.from("bikes").select("*, bike_images(image_url,is_primary,sort_order)").eq("status", "active").order("daily_price");
  if (error || !data) return { bikes: DEV_FLEET, fromSeed: true };
  const bikes = data.map((b: Record<string, unknown>) => ({
    ...(b as unknown as Bike),
    primary_image: ((b.bike_images as { image_url: string; is_primary: boolean }[] | undefined) || []).find((i) => i.is_primary)?.image_url
      || ((b.bike_images as { image_url: string }[] | undefined) || [])[0]?.image_url || null,
  }));
  return { bikes, fromSeed: false };
}
export async function getBikeById(id: string): Promise<Bike | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return DEV_FLEET.find((b) => b.id === id) || null;
  const { data } = await supabase.from("bikes").select("*, bike_images(*)").eq("id", id).single();
  if (!data) return null;
  const imgs = (data.bike_images as { image_url: string; is_primary: boolean }[] | undefined) || [];
  return { ...(data as unknown as Bike), images: data.bike_images as never, primary_image: imgs.find((i) => i.is_primary)?.image_url || imgs[0]?.image_url || null };
}
