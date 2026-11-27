import type {
  BikeCategory,
  BikeCategoryProfile,
  PresetTrip,
  PricingType,
  TripCalculatorInput,
  TripCalculatorResult,
} from "@/types";
import { config } from "./config";
import { formatINR } from "./format";
import { buildWhatsAppUrl } from "./whatsapp";

/** Real-world Ranchi, Jharkhand average petrol price per litre in INR */
export const RANCHI_PETROL_PRICE_PER_LITRE = 99.84;

export const BIKE_PROFILES: Record<BikeCategory, BikeCategoryProfile> = {
  scooter: {
    category: "scooter",
    name: "Scooter / Scooty",
    popularModel: "Honda Activa 6G / TVS NTorq",
    mileageKmPerLitre: 48,
    hourlyPrice: 50,
    dailyPrice: 450,
    securityDeposit: 1000,
    bestFor: "City errands, college commutes & quick running in Ranchi",
    iconName: "scooter",
  },
  commuter: {
    category: "commuter",
    name: "Daily Commuter",
    popularModel: "Honda SP Shine 125",
    mileageKmPerLitre: 62,
    hourlyPrice: 45,
    dailyPrice: 450,
    securityDeposit: 1000,
    bestFor: "Ultra-high mileage (65 km/l) and daily economical running",
    iconName: "commuter",
  },
  cruiser: {
    category: "cruiser",
    name: "Classic Cruiser",
    popularModel: "Royal Enfield Thunderbird 350X",
    mileageKmPerLitre: 35,
    hourlyPrice: 120,
    dailyPrice: 1200,
    securityDeposit: 2000,
    bestFor: "Patratu Valley ghats & scenic highway touring",
    iconName: "cruiser",
  },
  sports: {
    category: "sports",
    name: "Performance Street",
    popularModel: "Yamaha R15 V4 / MT-15 / Pulsar NS200",
    mileageKmPerLitre: 40,
    hourlyPrice: 100,
    dailyPrice: 1000,
    securityDeposit: 1500,
    bestFor: "Precision cornering, Ring Road expressway & weekend sprints",
    iconName: "sports",
  },
  adventure: {
    category: "adventure",
    name: "Highland Adventure",
    popularModel: "Royal Enfield Himalayan 411",
    mileageKmPerLitre: 32,
    hourlyPrice: 140,
    dailyPrice: 1400,
    securityDeposit: 2500,
    bestFor: "Netarhat plateau, Jonha & Hundru waterfall trails",
    iconName: "adventure",
  },
};

export const PRESET_TRIPS: PresetTrip[] = [
  {
    id: "patratu",
    name: "Patratu Valley Ghats",
    destination: "Patratu Dam & Overlook",
    distanceKm: 80,
    recommendedDurationHours: 8,
    recommendedCategory: "cruiser",
    pricingType: "hourly",
    badge: "Most Popular",
  },
  {
    id: "waterfalls",
    name: "Twin Waterfalls Circuit",
    destination: "Hundru & Jonha Falls",
    distanceKm: 95,
    recommendedDurationHours: 10,
    recommendedCategory: "sports",
    pricingType: "hourly",
    badge: "Scenic Route",
  },
  {
    id: "netarhat",
    name: "Netarhat Queen of Hills",
    destination: "Netarhat Highland Tour (2 Days)",
    distanceKm: 310,
    recommendedDurationHours: 48,
    recommendedCategory: "adventure",
    pricingType: "daily",
    badge: "2-Day Tour",
  },
  {
    id: "city-local",
    name: "Ranchi City Run",
    destination: "Local Errands, Morabadi & Main Road",
    distanceKm: 35,
    recommendedDurationHours: 5,
    recommendedCategory: "scooter",
    pricingType: "hourly",
    badge: "Best Value",
  },
];

export function calculateTripEstimate(input: TripCalculatorInput): TripCalculatorResult {
  const profile = BIKE_PROFILES[input.category] || BIKE_PROFILES.scooter;
  const durationHours = Math.max(1, input.durationHours);
  const distanceKm = Math.max(5, input.distanceKm);

  let rentalAmount = 0;
  let durationText = "";

  if (input.pricingType === "hourly") {
    const hours = Math.ceil(durationHours);
    rentalAmount = hours * profile.hourlyPrice;
    durationText = `${hours} hour${hours === 1 ? "" : "s"}`;
  } else {
    const days = Math.max(1, Math.ceil(durationHours / 24));
    rentalAmount = days * profile.dailyPrice;
    durationText = `${days} day${days === 1 ? "" : "s"}`;
  }

  // Fuel calculation
  const fuelLitres = Number((distanceKm / profile.mileageKmPerLitre).toFixed(1));
  const fuelCost = Math.round(fuelLitres * RANCHI_PETROL_PRICE_PER_LITRE);

  const securityDeposit = profile.securityDeposit;
  const netTripCost = rentalAmount + fuelCost;
  const totalInitialOutlay = netTripCost + securityDeposit;
  const costPerKm = Number((netTripCost / distanceKm).toFixed(2));

  return {
    category: input.category,
    categoryName: profile.name,
    pricingType: input.pricingType,
    durationHours,
    durationText,
    distanceKm,
    rentalAmount,
    fuelLitres,
    fuelCost,
    securityDeposit,
    netTripCost,
    totalInitialOutlay,
    costPerKm,
  };
}

export function buildCalculatorWhatsAppMessage(
  calc: TripCalculatorResult,
  tripName?: string
): string {
  const profile = BIKE_PROFILES[calc.category];
  const tripHeader = tripName ? ` for my trip to *${tripName}*` : "";
  const lines = [
    `Hello ${config.businessName}! I used your Trip Cost Estimator on the website${tripHeader}.`,
    ``,
    `🏍️ *Vehicle Type*: ${profile.name} (${profile.popularModel})`,
    `⏱️ *Planned Duration*: ${calc.durationText} (${calc.pricingType === "hourly" ? "Hourly" : "Daily"} plan)`,
    `🛣️ *Estimated Distance*: ~${calc.distanceKm} km`,
    ``,
    `📊 *Cost Estimate Breakdown*:`,
    `• Base Rental: ${formatINR(calc.rentalAmount)}`,
    `• Est. Fuel (${calc.fuelLitres} L @ ~₹${RANCHI_PETROL_PRICE_PER_LITRE.toFixed(0)}/L): ${formatINR(calc.fuelCost)}`,
    `• Net Trip Cost: ${formatINR(calc.netTripCost)} (~₹${calc.costPerKm}/km)`,
    `• Refundable Security Deposit: ${formatINR(calc.securityDeposit)}`,
    ``,
    `Please let me know which bikes in this category are available on these dates!`,
  ];
  return lines.join("\n");
}

export function buildCalculatorWhatsAppUrl(
  calc: TripCalculatorResult,
  tripName?: string,
  number = config.whatsappNumber
): string | null {
  return buildWhatsAppUrl(buildCalculatorWhatsAppMessage(calc, tripName), number);
}
