import { describe, expect, it } from "vitest";
import { calculateTotal, formatCurrency, formatDistance, sanitizeUserText } from "@/lib/format";

describe("calculateTotal", () => {
  it("computes subtotal, delivery fee, and total for standard quantities", () => {
    expect(calculateTotal(3, 40, 15)).toEqual({
      subtotal: 120,
      deliveryFee: 15,
      total: 135,
    });
  });

  it("handles zero delivery fee accurately", () => {
    expect(calculateTotal(1, 35, 0)).toEqual({
      subtotal: 35,
      deliveryFee: 0,
      total: 35,
    });
  });

  it("handles decimal prices without floating-point drift", () => {
    expect(calculateTotal(3, 33.33, 5.5)).toEqual({
      subtotal: 99.99,
      deliveryFee: 5.5,
      total: 105.49,
    });
  });

  it("throws RangeError for non-integer or non-positive quantities", () => {
    expect(() => calculateTotal(0, 40, 10)).toThrow(RangeError);
    expect(() => calculateTotal(-2, 40, 10)).toThrow(RangeError);
    expect(() => calculateTotal(1.5, 40, 10)).toThrow(RangeError);
  });

  it("throws RangeError for negative price or delivery fee", () => {
    expect(() => calculateTotal(2, -10, 5)).toThrow(RangeError);
    expect(() => calculateTotal(2, 40, -1)).toThrow(RangeError);
  });
});

describe("formatDistance", () => {
  it("formats sub-kilometer distances in meters", () => {
    expect(formatDistance(0.45)).toBe("450 m");
    expect(formatDistance(0.05)).toBe("50 m");
  });

  it("formats distances >= 1 km with one decimal place", () => {
    expect(formatDistance(1)).toBe("1.0 km");
    expect(formatDistance(2.36)).toBe("2.4 km");
  });

  it("returns 0 m for negative or non-finite values", () => {
    expect(formatDistance(-3)).toBe("0 m");
    expect(formatDistance(Number.NaN)).toBe("0 m");
  });
});

describe("formatCurrency and sanitizeUserText", () => {
  it("formats INR values with rupee symbol", () => {
    expect(formatCurrency(120)).toContain("120");
    expect(formatCurrency(120)).toContain("₹");
  });

  it("strips angle brackets and control characters from user text", () => {
    expect(sanitizeUserText("  <script>Hello</script>\u0007  World  ")).toBe(
      "scriptHello/script World"
    );
  });
});
