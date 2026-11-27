import { describe, it, expect } from "vitest";
import {
  calculateTripEstimate,
  buildCalculatorWhatsAppUrl,
  BIKE_PROFILES,
  RANCHI_PETROL_PRICE_PER_LITRE,
} from "@/lib/calculator";

describe("Trip Cost & Range Estimator Logic", () => {
  it("calculates hourly scooter rental accurately", () => {
    const res = calculateTripEstimate({
      category: "scooter",
      pricingType: "hourly",
      durationHours: 4,
      distanceKm: 48, // exactly 1 litre at 48 km/L
    });

    expect(res.rentalAmount).toBe(4 * 50); // ₹200
    expect(res.fuelLitres).toBe(1.0);
    expect(res.fuelCost).toBe(Math.round(1.0 * RANCHI_PETROL_PRICE_PER_LITRE)); // ₹100
    expect(res.netTripCost).toBe(200 + res.fuelCost);
    expect(res.securityDeposit).toBe(1000);
    expect(res.totalInitialOutlay).toBe(res.netTripCost + 1000);
    expect(res.durationText).toBe("4 hours");
  });

  it("calculates multi-day cruiser trip accurately", () => {
    const res = calculateTripEstimate({
      category: "cruiser",
      pricingType: "daily",
      durationHours: 48, // 2 days
      distanceKm: 310,
    });

    expect(res.rentalAmount).toBe(2 * 1200); // ₹2400
    expect(res.securityDeposit).toBe(2000);
    expect(res.durationText).toBe("2 days");
    expect(res.fuelLitres).toBe(Number((310 / 35).toFixed(1)));
    expect(res.netTripCost).toBe(2400 + res.fuelCost);
    expect(res.costPerKm).toBeGreaterThan(0);
  });

  it("generates WhatsApp deep link with all parameters encoded", () => {
    const res = calculateTripEstimate({
      category: "adventure",
      pricingType: "daily",
      durationHours: 24,
      distanceKm: 150,
    });

    const url = buildCalculatorWhatsAppUrl(res, "Hundru Falls", "919876543210");
    expect(url).toContain("https://wa.me/919876543210");
    expect(url).toContain("Hundru%20Falls");
    expect(url).toContain("Adventure");
    expect(url).toContain("Security%20Deposit");
  });
});
