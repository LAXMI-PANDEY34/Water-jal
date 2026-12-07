/**
 * Pure business logic helpers for Water-Jal pricing, distance formatting,
 * city presets, and safe text normalization.
 */

export interface CityPreset {
  id: "patna" | "lucknow" | "delhi" | "mumbai" | "bengaluru";
  nameEn: string;
  nameHi: string;
  lat: number;
  lng: number;
}

export const INDIAN_CITIES: readonly CityPreset[] = [
  { id: "patna", nameEn: "Patna", nameHi: "पटना", lat: 25.5941, lng: 85.1376 },
  { id: "lucknow", nameEn: "Lucknow", nameHi: "लखनऊ", lat: 26.8467, lng: 80.9462 },
  { id: "delhi", nameEn: "Delhi", nameHi: "दिल्ली", lat: 28.6139, lng: 77.209 },
  { id: "mumbai", nameEn: "Mumbai", nameHi: "मुंबई", lat: 19.076, lng: 72.8777 },
  { id: "bengaluru", nameEn: "Bengaluru", nameHi: "बेंगलुरु", lat: 12.9716, lng: 77.5946 },
] as const;

export interface TotalBreakdown {
  subtotal: number;
  deliveryFee: number;
  total: number;
}

/**
 * Calculates the line-item total for a 20L water can order.
 * Note: The authoritative total is also enforced by the Supabase database trigger.
 *
 * @param quantity Number of 20L water cans (1 to 100)
 * @param canPrice Price per 20L can in INR
 * @param deliveryFee Flat delivery fee in INR
 * @returns Breakdown containing subtotal, deliveryFee, and total in INR
 */
export function calculateTotal(
  quantity: number,
  canPrice: number,
  deliveryFee: number
): TotalBreakdown {
  if (!Number.isFinite(quantity) || quantity < 1 || !Number.isInteger(quantity)) {
    throw new RangeError("Quantity must be a positive integer.");
  }
  if (!Number.isFinite(canPrice) || canPrice < 0) {
    throw new RangeError("Can price must be a non-negative number.");
  }
  if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
    throw new RangeError("Delivery fee must be a non-negative number.");
  }

  const subtotal = Math.round(quantity * canPrice * 100) / 100;
  const roundedFee = Math.round(deliveryFee * 100) / 100;
  const total = Math.round((subtotal + roundedFee) * 100) / 100;

  return {
    subtotal,
    deliveryFee: roundedFee,
    total,
  };
}

/**
 * Formats a distance in kilometers for display in meters or kilometers.
 *
 * @param distanceKm Distance in kilometers
 * @returns Human-readable distance string (e.g., "450 m" or "2.4 km")
 */
export function formatDistance(distanceKm: number): string {
  if (!Number.isFinite(distanceKm) || distanceKm < 0) {
    return "0 m";
  }

  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return `${meters} m`;
  }

  return `${distanceKm.toFixed(1)} km`;
}

/**
 * Formats an amount in Indian Rupees (INR).
 *
 * @param amount Amount in rupees
 * @returns Formatted currency string with ₹ symbol
 */
export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) {
    return "₹0";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

/**
 * Strips control characters and normalizes whitespace from user-supplied text.
 * React escapes rendered text automatically, and this provides an extra hygiene layer.
 *
 * @param value Raw string input
 * @returns Sanitized and trimmed string
 */
export function sanitizeUserText(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
