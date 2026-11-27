/** WhatsApp click-to-chat. Number comes ONLY from config (env var). */
import { config } from "./config";
import { formatINR } from "./format";
import { formatIST } from "./format";
import type { PriceQuote } from "@/types";

export interface WhatsAppBookingDetails {
  bookingCode: string; bikeName: string; pickupAt: string; returnAt: string;
  quote: PriceQuote; customerName: string; customerPhone: string;
}
export function buildWhatsAppMessage(d: WhatsAppBookingDetails): string {
  const lines = [
    `Hello ${config.businessName}! I would like to book a bike.`,
    ``,
    `Booking Ref: ${d.bookingCode}`,
    `Bike: ${d.bikeName}`,
    `Pickup: ${formatIST(d.pickupAt)}`,
    `Return: ${formatIST(d.returnAt)}`,
    `Duration: ${d.quote.durationText} (${d.quote.pricingType === "hourly" ? "hourly" : "daily"} rental)`,
    `Rental Price: ${formatINR(d.quote.rentalAmount)}`,
    `Security Deposit: ${formatINR(d.quote.depositAmount)}`,
    `Total Payable: ${formatINR(d.quote.totalAmount)}`,
    ``,
    `Name: ${d.customerName}`,
    `Phone: ${d.customerPhone}`,
    ``,
    `Please confirm my booking. Thank you!`,
  ];
  return lines.join("\n");
}
export function buildWhatsAppUrl(message: string, number = config.whatsappNumber): string | null {
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
export function buildBookingWhatsAppUrl(d: WhatsAppBookingDetails): string | null {
  return buildWhatsAppUrl(buildWhatsAppMessage(d));
}
export function buildAdminReplyUrl(customerPhone: string, message: string): string | null {
  const digits = customerPhone.replace(/[^0-9]/g, "");
  const num = digits.length === 10 ? `91${digits}` : digits;
  return buildWhatsAppUrl(message, num);
}
