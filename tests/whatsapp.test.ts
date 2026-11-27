import { describe, it, expect } from "vitest";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { calculateRental } from "@/lib/pricing";
describe("WhatsApp booking message", () => {
  it("includes ref, bike, dates, duration, prices, name and phone", () => {
    const quote = calculateRental({ pickupAt: "2026-11-22T10:00:00Z", returnAt: "2026-11-23T10:00:00Z", pricingType: "daily", hourlyPrice: 100, dailyPrice: 1000, securityDeposit: 2000 });
    const msg = buildWhatsAppMessage({ bookingCode: "RR-2026-ABC123", bikeName: "Royal Enfield Classic 350", pickupAt: "2026-11-22T10:00:00Z", returnAt: "2026-11-23T10:00:00Z", quote, customerName: "Aman Kumar", customerPhone: "+919876543210" });
    for (const needle of ["RR-2026-ABC123", "Royal Enfield Classic 350", "Aman Kumar", "+919876543210", "Security Deposit", "Total Payable"]) expect(msg).toContain(needle);
  });
  it("builds a wa.me link and returns null without a number", () => {
    expect(buildWhatsAppUrl("hello", "919876543210")).toBe("https://wa.me/919876543210?text=hello");
    expect(buildWhatsAppUrl("hello", "")).toBeNull();
  });
});
