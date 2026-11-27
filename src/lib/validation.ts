import { z } from "zod";
/** Normalise Indian phone numbers: 10 digits -> +91, keep existing country code. */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `+91${digits.slice(1)}`;
  return `+${digits}`;
}
export const phoneSchema = z.string().transform((v) => normalizePhone(v))
  .refine((v) => /^\+91[6-9]\d{9}$/.test(v), { message: "Enter a valid Indian mobile number (10 digits, starting 6–9)." });

export const bookingFormSchema = z.object({
  bikeId: z.string().uuid("Invalid bike selected."),
  pickupAt: z.string().min(1, "Pickup date and time are required."),
  returnAt: z.string().min(1, "Return date and time are required."),
  pricingType: z.enum(["hourly", "daily"]),
  name: z.string().trim().min(2, "Full name is required.").max(100),
  phone: z.string().min(10, "Phone number is required."),
  email: z.string().trim().email("Enter a valid email address.").optional().or(z.literal("")),
  termsAccepted: z.boolean().refine((v) => v === true, { message: "Please accept the rental terms to continue." }),
}).refine((d) => new Date(d.returnAt) > new Date(d.pickupAt), { message: "Return must be after pickup.", path: ["returnAt"] })
  .refine((d) => (new Date(d.returnAt).getTime() - new Date(d.pickupAt).getTime()) <= 30 * 24 * 3600 * 1000, { message: "Maximum rental period is 30 days.", path: ["returnAt"] });

export const bikeSchema = z.object({
  name: z.string().trim().min(2).max(120), brand: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1).max(80), registration_number: z.string().trim().max(20).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
  category: z.enum(["scooter", "commuter", "cruiser", "sports", "adventure"]),
  engine_capacity: z.coerce.number().int().min(50).max(2000).optional().nullable(),
  mileage: z.coerce.number().min(0).max(200).optional().nullable(),
  transmission: z.string().max(30).optional().nullable(), fuel_type: z.string().max(30).optional().nullable(),
  hourly_price: z.coerce.number().min(0), daily_price: z.coerce.number().min(0),
  security_deposit: z.coerce.number().min(0), status: z.enum(["active", "maintenance", "archived"]),
});
export const maintenanceSchema = z.object({
  bike_id: z.string().uuid(), starts_at: z.string().min(1), ends_at: z.string().min(1), reason: z.string().max(500).optional(),
}).refine((d) => new Date(d.ends_at) > new Date(d.starts_at), { message: "End must be after start.", path: ["ends_at"] });
