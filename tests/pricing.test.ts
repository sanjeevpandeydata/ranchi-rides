import { describe, it, expect } from "vitest";
import { billableHours, billableDays, calculateRental } from "@/lib/pricing";
const base = { hourlyPrice: 100, dailyPrice: 1000, securityDeposit: 2000 };
describe("hourly pricing", () => {
  it("charges a started hour in full, min 1h", () => {
    expect(billableHours(new Date("2026-11-22T10:00:00Z"), new Date("2026-11-22T12:10:00Z"))).toBe(3);
    expect(billableHours(new Date("2026-11-22T10:00:00Z"), new Date("2026-11-22T10:20:00Z"))).toBe(1);
    expect(billableHours(new Date("2026-11-22T10:00:00Z"), new Date("2026-11-22T12:00:00Z"))).toBe(2);
  });
  it("calculates rental + deposit separately", () => {
    const q = calculateRental({ pickupAt: "2026-11-22T10:00:00Z", returnAt: "2026-11-22T12:10:00Z", pricingType: "hourly", ...base });
    expect(q.units).toBe(3); expect(q.rentalAmount).toBe(300); expect(q.depositAmount).toBe(2000); expect(q.totalAmount).toBe(2300);
  });
});
describe("daily pricing", () => {
  it("charges a started day in full, min 1 day", () => {
    expect(billableDays(new Date("2026-11-22T10:00:00Z"), new Date("2026-11-23T12:00:00Z"))).toBe(2); // 26h
    expect(billableDays(new Date("2026-11-22T10:00:00Z"), new Date("2026-11-22T15:00:00Z"))).toBe(1);
    expect(billableDays(new Date("2026-11-22T10:00:00Z"), new Date("2026-11-24T10:00:00Z"))).toBe(2);
  });
  it("calculates daily quote", () => {
    const q = calculateRental({ pickupAt: "2026-11-22T10:00:00Z", returnAt: "2026-11-23T12:00:00Z", pricingType: "daily", ...base });
    expect(q.units).toBe(2); expect(q.rentalAmount).toBe(2000); expect(q.totalAmount).toBe(4000);
  });
});
