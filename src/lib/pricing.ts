/**
 * PRICING POLICY (documented, server-enforced — see README § Pricing)
 * - Hourly: billable hours = ceil(total minutes / 60), minimum 1 hour.
 *   Any started hour is charged in full (e.g. 2h 10m = 3 hours).
 * - Daily: billable days = ceil(total hours / 24), minimum 1 day.
 *   Any started day is charged in full (e.g. 26h = 2 days).
 * - Rental charge and security deposit are always shown separately.
 * - The server recomputes the price from the bike's stored rates and stores
 *   a snapshot (price_per_unit / rental_amount / deposit_amount /
 *   total_amount) on the booking. The price is never silently altered after
 *   submission; any change requires a new booking or an admin-recorded
 *   payment record.
 */
import type { PricingType, PriceQuote } from "@/types";

export function billableHours(pickup: Date, ret: Date): number {
  const minutes = (ret.getTime() - pickup.getTime()) / 60000;
  if (minutes <= 0) return 0;
  return Math.max(1, Math.ceil(minutes / 60));
}
export function billableDays(pickup: Date, ret: Date): number {
  const hours = (ret.getTime() - pickup.getTime()) / 3600000;
  if (hours <= 0) return 0;
  return Math.max(1, Math.ceil(hours / 24));
}
export function durationText(pickup: Date, ret: Date, type: PricingType): string {
  const hours = billableHours(pickup, ret);
  if (type === "hourly") return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = billableDays(pickup, ret);
  const remHours = hours - (days - 1) * 24;
  return days === 1 && remHours > 0 && hours < 24
    ? `${hours} hours (1 day)`
    : `${days} day${days === 1 ? "" : "s"}`;
}
export function calculateRental(args: {
  pickupAt: Date | string; returnAt: Date | string;
  pricingType: PricingType; hourlyPrice: number; dailyPrice: number; securityDeposit: number;
}): PriceQuote {
  const pickup = new Date(args.pickupAt); const ret = new Date(args.returnAt);
  const units = args.pricingType === "hourly" ? billableHours(pickup, ret) : billableDays(pickup, ret);
  const pricePerUnit = args.pricingType === "hourly" ? args.hourlyPrice : args.dailyPrice;
  const rentalAmount = units * pricePerUnit;
  return {
    pricingType: args.pricingType, units,
    unitLabel: args.pricingType === "hourly" ? "hour" : "day",
    pricePerUnit, rentalAmount,
    depositAmount: args.securityDeposit,
    totalAmount: rentalAmount + args.securityDeposit,
    durationText: durationText(pickup, ret, args.pricingType),
  };
}
