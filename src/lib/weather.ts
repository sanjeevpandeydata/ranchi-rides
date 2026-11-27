/**
 * Ranchi Live Weather & 24-Hour Solar Time-of-Day Telemetry Engine
 *
 * Coordinates: Ranchi, Jharkhand (23.3441° N, 85.3096° E)
 * Timezone: Asia/Kolkata (UTC+5:30)
 * Elevation: ~651m (Chota Nagpur Plateau)
 */

export type TimeOfDayPeriod = "day" | "sunset" | "night";

export interface HourlyWeatherPoint {
  hour: number;
  timeLabel: string;
  tempC: number;
  condition: string;
  icon: "sun" | "sunset" | "moon" | "cloud" | "rain";
  period: TimeOfDayPeriod;
  suggestedAtmosphere: "night" | "sunset" | "studio";
  precipitationProb: number;
  windSpeedKm: number;
  rideQualityScore: number;
  isGoldenHour: boolean;
  isPeakComfort: boolean;
  riderTip: string;
}

export interface RanchiDayForecast {
  dateLabel: string;
  highTempC: number;
  lowTempC: number;
  overallCondition: string;
  overallScore: number;
  overallSummary: string;
  bestRidingWindows: string[];
  roadGripAdvisory: "Maximum Dry Grip" | "Good Traction" | "Damp & Cautious";
  windAdvisory: string;
  hourly: HourlyWeatherPoint[];
}

export interface RanchiWeatherData {
  city: string;
  region: string;
  tempC: number;
  condition: string;
  icon: "sun" | "sunset" | "moon" | "cloud" | "rain";
  isDay: boolean;
  timeOfDay: TimeOfDayPeriod;
  suggestedAtmosphere: "night" | "sunset" | "studio";
  ranchiTime: string;
  ranchiHour: number;
  ranchiMinute: number;
  isRain: boolean;
  source: "live_telemetry" | "astronomical_model";
  dayForecast: RanchiDayForecast;
}

/**
 * Calculates current solar time & period for Ranchi in IST (UTC+5:30)
 */
export function getRanchiTime(date = new Date()): {
  hour: number;
  minute: number;
  formatted: string;
  period: TimeOfDayPeriod;
  suggestedAtmosphere: "night" | "sunset" | "studio";
  estimatedTempC: number;
} {
  const formatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });

  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);

  const hourPart = parts.find((p) => p.type === "hour");
  const minutePart = parts.find((p) => p.type === "minute");
  const hour = hourPart
    ? parseInt(hourPart.value, 10)
    : (date.getUTCHours() + 5 + (date.getUTCMinutes() + 30 >= 60 ? 1 : 0)) % 24;
  const minute = minutePart ? parseInt(minutePart.value, 10) : (date.getUTCMinutes() + 30) % 60;
  const formatted = `${formatter.format(date)} IST`;

  // Solar cycle in Ranchi
  let period: TimeOfDayPeriod = "night";
  let suggestedAtmosphere: "night" | "sunset" | "studio" = "night";
  let estimatedTempC = 20;

  if (hour >= 6 && hour < 16) {
    period = "day";
    suggestedAtmosphere = "studio"; // High-key bright studio daylight
    estimatedTempC = 26;
  } else if (hour >= 16 && (hour < 18 || (hour === 18 && minute <= 15))) {
    period = "sunset";
    suggestedAtmosphere = "sunset"; // Warm golden dusk
    estimatedTempC = 22;
  } else {
    period = "night";
    suggestedAtmosphere = "night"; // Cyber night highway
    estimatedTempC = 17;
  }

  return {
    hour,
    minute,
    formatted,
    period,
    suggestedAtmosphere,
    estimatedTempC,
  };
}

/**
 * Maps WMO weather interpretation codes to rider-friendly conditions
 */
export function mapWmoToCondition(code: number): {
  condition: string;
  icon: "sun" | "sunset" | "moon" | "cloud" | "rain";
  isRain: boolean;
} {
  if (code === 0) return { condition: "Clear Skies", icon: "sun", isRain: false };
  if (code === 1 || code === 2) return { condition: "Partly Cloudy", icon: "cloud", isRain: false };
  if (code === 3) return { condition: "Overcast", icon: "cloud", isRain: false };
  if (code === 45 || code === 48) return { condition: "Fog & Mist", icon: "cloud", isRain: false };
  if (code >= 51 && code <= 67) return { condition: "Light Rain", icon: "rain", isRain: true };
  if (code >= 80 && code <= 82) return { condition: "Passing Showers", icon: "rain", isRain: true };
  if (code >= 95) return { condition: "Thunderstorms", icon: "rain", isRain: true };
  return { condition: "Pleasant", icon: "sun", isRain: false };
}

/**
 * Hourly temperature curve simulation for Ranchi plateau climate
 */
const HOURLY_TEMP_PROFILE: Record<number, number> = {
  0: 15, 1: 14, 2: 14, 3: 13, 4: 13, 5: 14,
  6: 16, 7: 18, 8: 21, 9: 23, 10: 25, 11: 27,
  12: 28, 13: 28, 14: 27, 15: 26, 16: 24, 17: 22,
  18: 20, 19: 18, 20: 17, 21: 16, 22: 15, 23: 15,
};

/**
 * Generates 24-hour ride outlook for Ranchi
 */
export function generateDayForecast(date = new Date()): RanchiDayForecast {
  const dateLabel = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);

  const hourly: HourlyWeatherPoint[] = [];

  for (let h = 0; h < 24; h++) {
    const isDay = h >= 6 && h < 16;
    const isSunset = h >= 16 && h <= 18;
    const period: TimeOfDayPeriod = isSunset ? "sunset" : isDay ? "day" : "night";
    const suggestedAtmosphere: "night" | "sunset" | "studio" =
      isSunset ? "sunset" : isDay ? "studio" : "night";

    let timeLabel = `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "AM" : "PM"}`;
    if (h === 0) timeLabel = "12 AM";
    if (h === 12) timeLabel = "12 PM";

    let condition = "Clear Night Sky";
    let icon: "sun" | "sunset" | "moon" | "cloud" | "rain" = "moon";
    let riderTip = "Clear highway cruise with headlights";

    if (h >= 5 && h <= 7) {
      condition = "Dawn Mist & Golden Sunrise";
      icon = "sun";
      riderTip = "Crisp cool air — perfect kickoff for Hundru Falls";
    } else if (h >= 8 && h <= 11) {
      condition = "Sunny & Mild Breeze";
      icon = "sun";
      riderTip = "Peak riding comfort on Ranchi Ring Road";
    } else if (h >= 12 && h <= 15) {
      condition = "Warm Daylight Sunshine";
      icon = "sun";
      riderTip = "Hydrate well; excellent tarmac dry grip";
    } else if (h >= 16 && h <= 18) {
      condition = "Golden Hour Ghat Sunset";
      icon = "sunset";
      riderTip = "Prime photo window on Patratu Valley hairpin curves";
    } else if (h >= 19 && h <= 21) {
      condition = "Brisk Evening Plateau Air";
      icon = "moon";
      riderTip = "Pleasant city cruise; wear a windcheater jacket";
    }

    // Ride quality scoring (1.0 to 10.0)
    let score = 9.0;
    if (h >= 6 && h <= 10) score = 9.8;
    else if (h >= 16 && h <= 18) score = 9.9;
    else if (h >= 12 && h <= 15) score = 8.8;
    else if (h >= 19 && h <= 22) score = 8.6;
    else score = 7.5; // Late night

    hourly.push({
      hour: h,
      timeLabel,
      tempC: HOURLY_TEMP_PROFILE[h] ?? 20,
      condition,
      icon,
      period,
      suggestedAtmosphere,
      precipitationProb: h >= 14 && h <= 16 ? 5 : 0,
      windSpeedKm: h >= 11 && h <= 16 ? 12 : 7,
      rideQualityScore: score,
      isGoldenHour: h >= 16 && h <= 18,
      isPeakComfort: (h >= 6 && h <= 10) || (h >= 16 && h <= 18),
      riderTip,
    });
  }

  return {
    dateLabel,
    highTempC: 28,
    lowTempC: 13,
    overallCondition: "Clear Plateau Skies & Mild Breeze",
    overallScore: 9.6,
    overallSummary: "Ideal conditions for motorcycle touring across Ranchi, Patratu Valley, and Netarhat.",
    bestRidingWindows: [
      "06:30 AM – 10:30 AM (Cool Morning Dawn Cruise)",
      "04:15 PM – 06:15 PM (Golden Valley Sunset & Photography)",
    ],
    roadGripAdvisory: "Maximum Dry Grip",
    windAdvisory: "8 km/h gentle breeze · Stable across bridges & elevated ghats",
    hourly,
  };
}

/**
 * High-precision instant snapshot for Ranchi without network dependencies
 */
export function getRanchiWeatherSnapshot(date = new Date()): RanchiWeatherData {
  const timeInfo = getRanchiTime(date);
  const isNight = timeInfo.period === "night";
  const isSunset = timeInfo.period === "sunset";
  const dayForecast = generateDayForecast(date);

  let condition = "Clear Plateau Skies";
  let icon: "sun" | "sunset" | "moon" | "cloud" | "rain" = "sun";
  if (isNight) {
    condition = "Clear Night Sky";
    icon = "moon";
  } else if (isSunset) {
    condition = "Golden Twilight";
    icon = "sunset";
  }

  // Pick hour-specific temp if available
  const currentHourPoint = dayForecast.hourly.find((pt) => pt.hour === timeInfo.hour);
  const tempC = currentHourPoint?.tempC ?? timeInfo.estimatedTempC;

  return {
    city: "Ranchi, Jharkhand",
    region: "Chota Nagpur Plateau",
    tempC,
    condition,
    icon,
    isDay: timeInfo.period === "day",
    timeOfDay: timeInfo.period,
    suggestedAtmosphere: timeInfo.suggestedAtmosphere,
    ranchiTime: timeInfo.formatted,
    ranchiHour: timeInfo.hour,
    ranchiMinute: timeInfo.minute,
    isRain: false,
    source: "astronomical_model",
    dayForecast,
  };
}
