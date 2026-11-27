import { describe, it, expect } from "vitest";
import {
  getRanchiTime,
  mapWmoToCondition,
  getRanchiWeatherSnapshot,
  generateDayForecast,
} from "@/lib/weather";

describe("Ranchi Weather & Solar Time Engine", () => {
  it("determines daytime atmosphere for 11:00 AM IST", () => {
    // 11:00 AM IST = 05:30 UTC
    const date = new Date("2026-11-25T05:30:00Z");
    const result = getRanchiTime(date);

    expect(result.hour).toBe(11);
    expect(result.period).toBe("day");
    expect(result.suggestedAtmosphere).toBe("studio");
  });

  it("determines golden sunset atmosphere for 5:15 PM IST", () => {
    // 17:15 IST = 11:45 UTC
    const date = new Date("2026-11-25T11:45:00Z");
    const result = getRanchiTime(date);

    expect(result.hour).toBe(17);
    expect(result.period).toBe("sunset");
    expect(result.suggestedAtmosphere).toBe("sunset");
  });

  it("determines cyber night atmosphere for 9:45 PM IST", () => {
    // 21:45 IST = 16:15 UTC
    const date = new Date("2026-11-25T16:15:00Z");
    const result = getRanchiTime(date);

    expect(result.hour).toBe(21);
    expect(result.period).toBe("night");
    expect(result.suggestedAtmosphere).toBe("night");
  });

  it("maps WMO codes properly to conditions and rain flag", () => {
    const clear = mapWmoToCondition(0);
    expect(clear.condition).toBe("Clear Skies");
    expect(clear.isRain).toBe(false);

    const rain = mapWmoToCondition(61);
    expect(rain.condition).toBe("Light Rain");
    expect(rain.isRain).toBe(true);

    const storms = mapWmoToCondition(95);
    expect(storms.condition).toBe("Thunderstorms");
    expect(storms.isRain).toBe(true);
  });

  it("generates 24-hour day forecast with ride quality scores and advisories", () => {
    const forecast = generateDayForecast();

    expect(forecast.hourly).toHaveLength(24);
    expect(forecast.highTempC).toBeGreaterThan(forecast.lowTempC);
    expect(forecast.overallScore).toBeGreaterThanOrEqual(9.0);
    expect(forecast.bestRidingWindows.length).toBeGreaterThan(0);
    expect(forecast.roadGripAdvisory).toBe("Maximum Dry Grip");

    // Check specific hour slots
    const dawn = forecast.hourly[6];
    expect(dawn.period).toBe("day");
    expect(dawn.suggestedAtmosphere).toBe("studio");

    const sunset = forecast.hourly[17];
    expect(sunset.isGoldenHour).toBe(true);
    expect(sunset.period).toBe("sunset");
    expect(sunset.suggestedAtmosphere).toBe("sunset");
    expect(sunset.rideQualityScore).toBe(9.9);

    const night = forecast.hourly[21];
    expect(night.period).toBe("night");
    expect(night.suggestedAtmosphere).toBe("night");
  });

  it("generates a complete valid Ranchi weather snapshot with attached dayForecast", () => {
    const snapshot = getRanchiWeatherSnapshot();

    expect(snapshot.city).toBe("Ranchi, Jharkhand");
    expect(snapshot.region).toBe("Chota Nagpur Plateau");
    expect(typeof snapshot.tempC).toBe("number");
    expect(snapshot.ranchiTime).toContain("IST");
    expect(["day", "sunset", "night"]).toContain(snapshot.timeOfDay);
    expect(["studio", "sunset", "night"]).toContain(snapshot.suggestedAtmosphere);
    expect(snapshot.dayForecast.hourly).toHaveLength(24);
  });
});
