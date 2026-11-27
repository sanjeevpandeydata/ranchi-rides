import { NextResponse } from "next/server";
import { getRanchiWeatherSnapshot, mapWmoToCondition, RanchiWeatherData } from "@/lib/weather";

export const revalidate = 300; // Cache for 5 minutes

export async function GET() {
  const fallback = getRanchiWeatherSnapshot();

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    const res = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=23.3441&longitude=85.3096&current=temperature_2m,relative_humidity_2m,is_day,precipitation,weather_code&timezone=Asia%2FKolkata",
      {
        signal: controller.signal,
        next: { revalidate: 300 },
      }
    );
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      const current = data.current;
      const wmo = mapWmoToCondition(current.weather_code ?? 0);
      const isDay = Boolean(current.is_day);

      const weatherData: RanchiWeatherData = {
        ...fallback,
        tempC: Math.round(current.temperature_2m ?? fallback.tempC),
        condition: wmo.condition,
        icon: isDay ? (wmo.isRain ? "rain" : wmo.icon) : "moon",
        isDay,
        isRain: wmo.isRain || (current.precipitation ?? 0) > 0.1,
        source: "live_telemetry",
      };

      return NextResponse.json(weatherData, {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      });
    }
  } catch {
    // Network timeout or offline sandbox - gracefully return high-accuracy fallback snapshot
  }

  return NextResponse.json(fallback, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
