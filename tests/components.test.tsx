import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SupplierCard } from "@/components/SupplierCard";
import { OrderForm } from "@/components/OrderForm";
import { StatusBadge } from "@/components/StatusBadge";
import type { OrderStatus } from "@/types/database";

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
    },
    rpc: vi.fn().mockResolvedValue({ data: [], error: null }),
  }),
}));

describe("SupplierCard", () => {
  it("renders supplier name, formatted distance, per-can price, delivery fee, and rating", () => {
    render(
      <SupplierCard
        supplier={{
          id: "11111111-1111-4111-8111-111111111111",
          name: "Kaveri RO Jal",
          address: "Kankarbagh Main Road, Patna",
          can_price: 45,
          delivery_fee: 10,
          rating_avg: 4.7,
          rating_count: 18,
          distance_km: 0.75,
        }}
      />
    );

    expect(screen.getByText("Kaveri RO Jal")).toBeInTheDocument();
    expect(screen.getByText("Kankarbagh Main Road, Patna")).toBeInTheDocument();
    expect(screen.getByText(/750 m/)).toBeInTheDocument();
    expect(screen.getByText(/45/)).toBeInTheDocument();
    expect(screen.getByText(/4\.7 \(18 reviews\)/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Order now" })).toHaveAttribute(
      "href",
      "/order/11111111-1111-4111-8111-111111111111"
    );
  });

  it("shows Free delivery and New supplier when fee and review count are zero", () => {
    render(
      <SupplierCard
        supplier={{
          id: "22222222-2222-4222-8222-222222222222",
          name: "Shuddha Jal Center",
          address: "Gomti Nagar, Lucknow",
          can_price: 35,
          delivery_fee: 0,
          rating_avg: 0,
          rating_count: 0,
          distance_km: 2.5,
        }}
      />
    );

    expect(screen.getByText("2.5 km away")).toBeInTheDocument();
    expect(screen.getByText("Free delivery")).toBeInTheDocument();
    expect(screen.getByText("New supplier")).toBeInTheDocument();
  });
});

describe("OrderForm", () => {
  const supplier = {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Kaveri RO Jal",
    address: "Kankarbagh, Patna",
    can_price: 40,
    delivery_fee: 10,
    is_available: true,
  };

  it("displays Zod validation errors for invalid quantity and short delivery address", () => {
    const mockSubmit = vi.fn();
    render(<OrderForm supplier={supplier} onSubmitOrder={mockSubmit} />);

    const qtyInput = screen.getByLabelText("Number of 20L cans");
    const addressInput = screen.getByLabelText("Delivery address");

    fireEvent.change(qtyInput, { target: { value: "0" } });
    fireEvent.change(addressInput, { target: { value: "Ab" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirm Order" }));

    expect(screen.getByText("Minimum order is 1 can")).toBeInTheDocument();
    expect(screen.getByText("Delivery address must be at least 5 characters")).toBeInTheDocument();
    expect(mockSubmit).not.toHaveBeenCalled();
  });

  it("updates live price preview when quantity changes", () => {
    render(<OrderForm supplier={supplier} onSubmitOrder={vi.fn()} />);

    const qtyInput = screen.getByLabelText("Number of 20L cans");
    fireEvent.change(qtyInput, { target: { value: "4" } });

    expect(screen.getByTestId("live-total-preview")).toHaveTextContent("170");
  });
});

describe("StatusBadge", () => {
  it("renders every order status in English", () => {
    const expected: Record<OrderStatus, string> = {
      placed: "Placed",
      accepted: "Accepted",
      out_for_delivery: "Out for Delivery",
      delivered: "Delivered",
      cancelled: "Cancelled",
    };

    for (const [status, label] of Object.entries(expected)) {
      const { unmount } = render(<StatusBadge status={status as OrderStatus} locale="en" />);
      expect(screen.getByText(label)).toBeInTheDocument();
      unmount();
    }
  });

  it("renders Hindi labels when locale is hi", () => {
    render(<StatusBadge status="out_for_delivery" locale="hi" />);
    expect(screen.getByText("डिलीवरी के लिए निकला")).toBeInTheDocument();
  });
});
