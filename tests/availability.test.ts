import { describe, it, expect } from "vitest";
import { intervalsOverlap, isPeriodFree, isBikeAvailable } from "@/lib/availability";
describe("half-open overlap", () => {
  it("return == next pickup does NOT overlap", () => {
    expect(intervalsOverlap("2026-11-22T08:00:00Z", "2026-11-22T10:00:00Z", "2026-11-22T10:00:00Z", "2026-11-22T12:00:00Z")).toBe(false);
  });
  it("overlapping periods do overlap", () => {
    expect(intervalsOverlap("2026-11-22T08:00:00Z", "2026-11-22T11:00:00Z", "2026-11-22T10:00:00Z", "2026-11-22T12:00:00Z")).toBe(true);
    expect(intervalsOverlap("2026-11-22T08:00:00Z", "2026-11-22T12:00:00Z", "2026-11-22T09:00:00Z", "2026-11-22T10:00:00Z")).toBe(true);
  });
  it("pending bookings do not block (only confirmed/active + maintenance are passed in)", () => {
    expect(isPeriodFree([], "2026-11-22T10:00:00Z", "2026-11-22T12:00:00Z")).toBe(true);
    expect(isBikeAvailable({ bikeStatus: "active", blockingBookings: [], maintenanceBlocks: [], pickupAt: "2026-11-22T10:00:00Z", returnAt: "2026-11-22T12:00:00Z" }).available).toBe(true);
  });
  it("maintenance blocks availability", () => {
    const r = isBikeAvailable({ bikeStatus: "active", blockingBookings: [], maintenanceBlocks: [{ starts_at: "2026-11-22T09:00:00Z", ends_at: "2026-11-22T18:00:00Z" }], pickupAt: "2026-11-22T10:00:00Z", returnAt: "2026-11-22T12:00:00Z" });
    expect(r.available).toBe(false); expect(r.reason).toMatch(/maintenance/i);
  });
  it("non-active bike is unavailable", () => {
    expect(isBikeAvailable({ bikeStatus: "maintenance", blockingBookings: [], maintenanceBlocks: [], pickupAt: "2026-11-22T10:00:00Z", returnAt: "2026-11-22T12:00:00Z" }).available).toBe(false);
  });
});
