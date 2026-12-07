import { describe, expect, it } from "vitest";
import {
  createOrderSchema,
  createReviewSchema,
  loginSchema,
  nearbyQuerySchema,
  orderStatusUpdateSchema,
  signupSchema,
  supplierSetupSchema,
} from "@/lib/validators";

const VALID_UUID_1 = "11111111-1111-4111-8111-111111111111";
const VALID_UUID_2 = "22222222-2222-4222-8222-222222222222";

describe("signupSchema", () => {
  it("accepts valid customer and supplier signups", () => {
    const res = signupSchema.safeParse({
      fullName: "Rohan Kumar",
      email: "rohan@example.com",
      password: "password123",
      role: "customer",
    });
    expect(res.success).toBe(true);
  });

  it("rejects admin role and invalid email or short password", () => {
    expect(
      signupSchema.safeParse({
        fullName: "Admin User",
        email: "admin@example.com",
        password: "password123",
        role: "admin",
      }).success
    ).toBe(false);

    expect(
      signupSchema.safeParse({
        fullName: "A",
        email: "not-an-email",
        password: "123",
        role: "supplier",
      }).success
    ).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts valid login credentials", () => {
    expect(
      loginSchema.safeParse({
        email: "user@example.com",
        password: "secret12",
      }).success
    ).toBe(true);
  });

  it("rejects invalid email or short password", () => {
    expect(
      loginSchema.safeParse({
        email: "bad-email",
        password: "123",
      }).success
    ).toBe(false);
  });
});

describe("nearbyQuerySchema", () => {
  it("accepts valid coordinates and radius", () => {
    expect(nearbyQuerySchema.safeParse({ lat: 25.5941, lng: 85.1376, radiusKm: 10 }).success).toBe(
      true
    );
  });

  it("rejects out-of-bounds coordinates or radius", () => {
    expect(nearbyQuerySchema.safeParse({ lat: 95, lng: 85.1376, radiusKm: 10 }).success).toBe(
      false
    );
    expect(nearbyQuerySchema.safeParse({ lat: 25.5, lng: 85.1, radiusKm: 0 }).success).toBe(false);
  });
});

describe("supplierSetupSchema", () => {
  it("accepts valid water plant details", () => {
    const res = supplierSetupSchema.safeParse({
      name: "Ganga Pure RO Plant",
      address: "Boring Road Crossing, Patna 800001",
      lat: 25.61,
      lng: 85.12,
      serviceRadiusKm: 8,
      canPrice: 40,
      deliveryFee: 10,
      isAvailable: true,
    });
    expect(res.success).toBe(true);
  });

  it("rejects negative delivery fee or invalid coordinates", () => {
    expect(
      supplierSetupSchema.safeParse({
        name: "G",
        address: "123",
        lat: -120,
        lng: 85,
        serviceRadiusKm: 0,
        canPrice: 0,
        deliveryFee: -5,
        isAvailable: true,
      }).success
    ).toBe(false);
  });
});

describe("createOrderSchema", () => {
  it("accepts valid 20L water can order input", () => {
    const res = createOrderSchema.safeParse({
      supplierId: VALID_UUID_1,
      quantity: 5,
      deliveryAddress: "Flat 302, Shastri Nagar, Patna",
      slot: "morning",
      paymentMode: "upi",
    });
    expect(res.success).toBe(true);
  });

  it("rejects quantity > 100, quantity < 1, invalid slot, or bad UUID", () => {
    expect(
      createOrderSchema.safeParse({
        supplierId: "not-a-uuid",
        quantity: 101,
        deliveryAddress: "Home",
        slot: "midnight",
        paymentMode: "card",
      }).success
    ).toBe(false);
  });
});

describe("orderStatusUpdateSchema", () => {
  it("accepts valid status transition payload", () => {
    expect(
      orderStatusUpdateSchema.safeParse({
        orderId: VALID_UUID_1,
        status: "out_for_delivery",
      }).success
    ).toBe(true);
  });

  it("rejects unknown status or invalid UUID", () => {
    expect(
      orderStatusUpdateSchema.safeParse({
        orderId: "bad-id",
        status: "shipped",
      }).success
    ).toBe(false);
  });
});

describe("createReviewSchema", () => {
  it("accepts valid 1-5 star review", () => {
    expect(
      createReviewSchema.safeParse({
        orderId: VALID_UUID_1,
        supplierId: VALID_UUID_2,
        rating: 5,
        comment: "Very fast delivery and sealed cap.",
      }).success
    ).toBe(true);
  });

  it("rejects rating outside 1..5 or overly long comment", () => {
    expect(
      createReviewSchema.safeParse({
        orderId: VALID_UUID_1,
        supplierId: VALID_UUID_2,
        rating: 6,
        comment: "x".repeat(501),
      }).success
    ).toBe(false);
  });
});
