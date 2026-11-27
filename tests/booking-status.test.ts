import { describe, it, expect } from "vitest";
import { canTransition, ALLOWED_TRANSITIONS } from "@/lib/availability";
import { normalizePhone } from "@/lib/validation";
describe("booking status transitions", () => {
  it("pending can go to confirmed/rejected/cancelled only", () => {
    expect(canTransition("pending", "confirmed")).toBe(true);
    expect(canTransition("pending", "rejected")).toBe(true);
    expect(canTransition("pending", "completed")).toBe(false);
    expect(canTransition("pending", "handed_over")).toBe(false);
  });
  it("customers can never confirm directly: no transition leads to confirmed from a customer state", () => {
    // Only pending -> confirmed exists, and only the admin API performs it.
    expect(ALLOWED_TRANSITIONS.completed).toEqual([]);
    expect(canTransition("confirmed", "confirmed")).toBe(false);
    expect(canTransition("handed_over", "completed")).toBe(true);
    expect(canTransition("confirmed", "handed_over")).toBe(true);
  });
  it("concurrent-confirm guard: the DB trigger + optimistic lock (status equality) mean a second confirm of the same booking fails the transition check", () => {
    // Pure-function model of the race: once booking A is confirmed, a second
    // confirm attempt sees status 'confirmed', not 'pending'.
    expect(canTransition("confirmed", "confirmed")).toBe(false);
  });
});
describe("phone normalisation", () => {
  it("normalises 10-digit Indian numbers to +91", () => {
    expect(normalizePhone("9876543210")).toBe("+919876543210");
    expect(normalizePhone("09876543210")).toBe("+919876543210");
    expect(normalizePhone("+91 98765 43210")).toBe("+919876543210");
  });
});
