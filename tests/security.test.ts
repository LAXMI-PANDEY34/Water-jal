import { describe, expect, it, vi } from "vitest";
import { DEFAULT_USER_ERROR, toSafeErrorMessage } from "@/lib/errors";
import { getSafeRedirect } from "@/lib/redirect";

describe("getSafeRedirect", () => {
  it("allows valid internal relative paths", () => {
    expect(getSafeRedirect("/")).toBe("/");
    expect(getSafeRedirect("/find")).toBe("/find");
    expect(getSafeRedirect("/order/123?slot=now")).toBe("/order/123?slot=now");
  });

  it("rejects protocol-relative, backslash, and absolute scheme URLs", () => {
    expect(getSafeRedirect("//evil.com")).toBe("/");
    expect(getSafeRedirect("https://evil.com")).toBe("/");
    expect(getSafeRedirect("http://evil.com/find")).toBe("/");
    expect(getSafeRedirect("/\\evil.com")).toBe("/");
    expect(getSafeRedirect("/login?next=https://evil.com")).toBe("/");
  });

  it("rejects empty, null, undefined, and control characters", () => {
    expect(getSafeRedirect("")).toBe("/");
    expect(getSafeRedirect(null)).toBe("/");
    expect(getSafeRedirect(undefined)).toBe("/");
    expect(getSafeRedirect("/orders\r\nSet-Cookie: a=b")).toBe("/");
    expect(getSafeRedirect("/orders\u0000")).toBe("/");
  });

  it("returns custom fallback when provided", () => {
    expect(getSafeRedirect("//evil.com", "/find")).toBe("/find");
    expect(getSafeRedirect(null, "/supplier/dashboard")).toBe("/supplier/dashboard");
  });
});

describe("toSafeErrorMessage", () => {
  it("returns generic message and does not leak original internal error text", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const sensitiveError = new Error(
      'relation "public.internal_audit" does not exist; password=secret'
    );

    const safeMessage = toSafeErrorMessage(sensitiveError, "testContext");

    expect(safeMessage).toBe(DEFAULT_USER_ERROR);
    expect(safeMessage).not.toContain("internal_audit");
    expect(safeMessage).not.toContain("secret");
    expect(spy).toHaveBeenCalledTimes(1);

    spy.mockRestore();
  });

  it("supports custom generic fallback messages without exposing raw error", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const safeMessage = toSafeErrorMessage(
      { code: "42501", message: "new row violates row-level security policy" },
      "rlsTest",
      "Unable to save changes."
    );

    expect(safeMessage).toBe("Unable to save changes.");
    expect(safeMessage).not.toContain("42501");
    expect(safeMessage).not.toContain("row-level security");

    spy.mockRestore();
  });
});
