import { NextResponse } from "next/server";
import { getBikeById } from "@/lib/bikes";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const bike = await getBikeById((await params).id);
  if (!bike) return NextResponse.json({ error: "Bike not found." }, { status: 404 });
  return NextResponse.json({ bike });
}
