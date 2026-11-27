/**
 * AVAILABILITY LOGIC — half-open intervals [pickup, return).
 * A bike is available iff: status is "active", no overlapping confirmed /
 * handed-over booking, and no overlapping maintenance block.
 * Pending bookings NEVER block availability (they are unconfirmed requests).
 * Overlap test for half-open intervals: a.start < b.end && b.start < a.end,
 * so a return at 10:00 and a next pickup at 10:00 do NOT overlap.
 */
import type { BookingStatus } from "@/types";

export const BLOCKING_STATUSES: BookingStatus[] = ["confirmed", "handed_over"];
export const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending: ["confirmed", "rejected", "cancelled"],
  confirmed: ["handed_over", "cancelled"],
  handed_over: ["completed", "cancelled"],
  completed: [],
  rejected: [],
  cancelled: [],
};
export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  return (ALLOWED_TRANSITIONS[from] || []).includes(to);
}
export function intervalsOverlap(aStart: Date | string, aEnd: Date | string, bStart: Date | string, bEnd: Date | string): boolean {
  return new Date(aStart) < new Date(bEnd) && new Date(bStart) < new Date(aEnd);
}
export interface BlockingPeriod { starts_at: string; ends_at: string; }
export function isPeriodFree(periods: BlockingPeriod[], pickupAt: string, returnAt: string): boolean {
  return !periods.some((p) => intervalsOverlap(p.starts_at, p.ends_at, pickupAt, returnAt));
}
export function isBikeAvailable(args: {
  bikeStatus: string;
  blockingBookings: BlockingPeriod[];
  maintenanceBlocks: BlockingPeriod[];
  pickupAt: string; returnAt: string;
}): { available: boolean; reason?: string } {
  if (args.bikeStatus !== "active") return { available: false, reason: "This bike is currently unavailable." };
  if (!isPeriodFree(args.blockingBookings, args.pickupAt, args.returnAt))
    return { available: false, reason: "This bike is already booked for the selected dates." };
  if (!isPeriodFree(args.maintenanceBlocks, args.pickupAt, args.returnAt))
    return { available: false, reason: "This bike is under maintenance during the selected dates." };
  return { available: true };
}
