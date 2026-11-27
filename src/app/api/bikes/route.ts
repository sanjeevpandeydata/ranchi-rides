import { NextResponse } from "next/server";
import { getPublicBikes } from "@/lib/bikes";
export async function GET() {
  const { bikes } = await getPublicBikes();
  return NextResponse.json({ bikes });
}
