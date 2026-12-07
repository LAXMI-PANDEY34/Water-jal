import { z } from "zod";
import { sanitizeUserText } from "./format";

/**
 * Shared Zod validation schemas for all Water-Jal forms and server actions.
 */

const sanitizedString = (min: number, max: number, label: string) =>
  z
    .string()
    .transform((val) => sanitizeUserText(val))
    .pipe(
      z
        .string()
        .min(min, `${label} must be at least ${min} characters`)
        .max(max, `${label} must be at most ${max} characters`)
    );

export const signupSchema = z.object({
  fullName: sanitizedString(2, 80, "Full name"),
  email: z.string().trim().email("Enter a valid email address").max(120),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password must be at most 72 characters"),
  role: z.enum(["customer", "supplier"], {
    message: "Select either Customer or Supplier",
  }),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(120),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
});

export const nearbyQuerySchema = z.object({
  lat: z.coerce.number().min(-90, "Latitude must be >= -90").max(90, "Latitude must be <= 90"),
  lng: z.coerce
    .number()
    .min(-180, "Longitude must be >= -180")
    .max(180, "Longitude must be <= 180"),
  radiusKm: z.coerce.number().min(1, "Radius must be at least 1 km").max(50, "Radius max 50 km"),
});

export const supplierSetupSchema = z.object({
  name: sanitizedString(2, 100, "Plant name"),
  address: sanitizedString(5, 250, "Plant address"),
  lat: z.coerce.number().min(-90, "Invalid latitude").max(90, "Invalid latitude"),
  lng: z.coerce.number().min(-180, "Invalid longitude").max(180, "Invalid longitude"),
  serviceRadiusKm: z.coerce
    .number()
    .min(1, "Service radius must be at least 1 km")
    .max(50, "Service radius cannot exceed 50 km"),
  canPrice: z.coerce
    .number()
    .min(1, "Can price must be at least ₹1")
    .max(500, "Can price cannot exceed ₹500"),
  deliveryFee: z.coerce
    .number()
    .min(0, "Delivery fee cannot be negative")
    .max(500, "Delivery fee cannot exceed ₹500"),
  isAvailable: z.boolean().default(true),
});

export const createOrderSchema = z.object({
  supplierId: z.string().uuid("Invalid supplier identifier"),
  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number")
    .min(1, "Minimum order is 1 can")
    .max(100, "Maximum order is 100 cans"),
  deliveryAddress: sanitizedString(5, 300, "Delivery address"),
  slot: z.enum(["now", "morning", "evening"], {
    message: "Select a valid delivery slot",
  }),
  paymentMode: z.enum(["cod", "upi"], {
    message: "Select Cash on Delivery or UPI",
  }),
});

export const orderStatusUpdateSchema = z.object({
  orderId: z.string().uuid("Invalid order identifier"),
  status: z.enum(["placed", "accepted", "out_for_delivery", "delivered", "cancelled"]),
});

export const createReviewSchema = z.object({
  orderId: z.string().uuid("Invalid order identifier"),
  supplierId: z.string().uuid("Invalid supplier identifier"),
  rating: z.coerce
    .number()
    .int("Rating must be a whole number")
    .min(1, "Rating must be at least 1 star")
    .max(5, "Rating cannot exceed 5 stars"),
  comment: z
    .string()
    .max(500, "Review comment must be at most 500 characters")
    .transform((val) => sanitizeUserText(val))
    .optional()
    .default(""),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type NearbyQueryInput = z.infer<typeof nearbyQuerySchema>;
export type SupplierSetupInput = z.infer<typeof supplierSetupSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
