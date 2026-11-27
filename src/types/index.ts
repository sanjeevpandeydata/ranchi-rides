export type BikeStatus = "active" | "maintenance" | "archived";
export type BikeCategory = "scooter" | "commuter" | "cruiser" | "sports" | "adventure";
export type PricingType = "hourly" | "daily";
export type BookingStatus = "pending" | "confirmed" | "rejected" | "cancelled" | "handed_over" | "completed";
export type PaymentType = "rental" | "deposit" | "refund";
export type PaymentMethod = "cash" | "upi" | "bank_transfer" | "other";
export type PaymentStatus = "recorded" | "refunded" | "pending";
export type ProfileRole = "admin" | "staff";
export interface BikeImage { id: string; bike_id: string; image_url: string; is_primary: boolean; sort_order: number; }
export interface Bike {
  id: string; name: string; brand: string; model: string;
  registration_number: string | null; description: string | null;
  category: BikeCategory; engine_capacity: number | null; mileage: number | null;
  transmission: string | null; fuel_type: string | null;
  hourly_price: number; daily_price: number; monthly_price?: number; security_deposit: number;
  status: BikeStatus; images?: BikeImage[]; primary_image?: string | null;
  created_at?: string; updated_at?: string;
}
export interface Customer { id: string; name: string; phone: string; email: string | null; created_at?: string; total_rentals?: number; }
export interface Booking {
  id: string; booking_code: string; bike_id: string; customer_id: string;
  pickup_at: string; return_at: string; pricing_type: PricingType;
  rental_duration: number; price_per_unit: number; rental_amount: number;
  deposit_amount: number; total_amount: number; status: BookingStatus;
  admin_notes: string | null; confirmed_at: string | null;
  created_at?: string; updated_at?: string;
  bike?: Bike; customer?: Customer;
}
export interface MaintenanceBlock { id: string; bike_id: string; starts_at: string; ends_at: string; reason: string | null; created_at?: string; bike?: Bike; }
export interface PaymentRecord { id: string; booking_id: string; amount: number; payment_type: PaymentType; payment_method: PaymentMethod; payment_status: PaymentStatus; recorded_by: string | null; created_at?: string; }
export interface BookingInput { bikeId: string; pickupAt: string; returnAt: string; pricingType: PricingType; name: string; phone: string; email?: string; }
export interface PriceQuote { pricingType: PricingType; units: number; unitLabel: string; pricePerUnit: number; rentalAmount: number; depositAmount: number; totalAmount: number; durationText: string; }

export type RouteCategory = "all" | "ghats" | "waterfalls" | "highlands" | "loop";

export interface RanchiRoute {
  id: string;
  name: string;
  tagline: string;
  category: "ghats" | "waterfalls" | "highlands" | "loop";
  distanceKm: number;
  durationText: string;
  difficulty: "Easy Cruiser" | "Scenic Twisties" | "Highland Explorer";
  roadCondition: string;
  elevation: string;
  description: string;
  highlights: string[];
  stops: string[];
  proTip: string;
  bestTime: string;
  imageUrl: string;
  recommendedBikeId: string;
  recommendedBikeName: string;
  recommendedBikePrice: number;
  recommendedBikeCategory: BikeCategory;
}

export interface BikeCategoryProfile {
  category: BikeCategory;
  name: string;
  popularModel: string;
  mileageKmPerLitre: number;
  hourlyPrice: number;
  dailyPrice: number;
  securityDeposit: number;
  bestFor: string;
  iconName: "scooter" | "commuter" | "cruiser" | "sports" | "adventure";
}

export interface PresetTrip {
  id: string;
  name: string;
  destination: string;
  distanceKm: number;
  recommendedDurationHours: number;
  recommendedCategory: BikeCategory;
  pricingType: PricingType;
  badge: string;
}

export interface TripCalculatorInput {
  category: BikeCategory;
  pricingType: PricingType;
  durationHours: number;
  distanceKm: number;
}

export interface TripCalculatorResult {
  category: BikeCategory;
  categoryName: string;
  pricingType: PricingType;
  durationHours: number;
  durationText: string;
  distanceKm: number;
  rentalAmount: number;
  fuelLitres: number;
  fuelCost: number;
  securityDeposit: number;
  netTripCost: number;
  totalInitialOutlay: number;
  costPerKm: number;
}
