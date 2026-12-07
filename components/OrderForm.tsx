"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Banknote, Clock, Smartphone } from "lucide-react";
import { calculateTotal, formatCurrency } from "@/lib/format";
import { toSafeErrorMessage } from "@/lib/errors";
import { createOrderSchema } from "@/lib/validators";
import { useLocale } from "@/hooks/useLocale";
import { createOrderAction, type CustomerActionResult } from "@/app/customer/actions";
import type { DeliverySlot, PaymentMode } from "@/types/database";
import { ErrorBanner } from "./ErrorBanner";

export interface OrderSupplierInfo {
  id: string;
  name: string;
  address: string;
  can_price: number;
  delivery_fee: number;
  is_available: boolean;
}

interface OrderFormProps {
  supplier: OrderSupplierInfo;
  onSubmitOrder?: (input: {
    supplierId: string;
    quantity: number;
    deliveryAddress: string;
    slot: DeliverySlot;
    paymentMode: PaymentMode;
  }) => Promise<CustomerActionResult>;
}

/**
 * Interactive 20L water can order form with live price preview and Zod validation.
 */
export function OrderForm({ supplier, onSubmitOrder }: OrderFormProps) {
  const { tr } = useLocale();
  const router = useRouter();

  const [quantity, setQuantity] = useState<string>("2");
  const [deliveryAddress, setDeliveryAddress] = useState<string>("");
  const [slot, setSlot] = useState<DeliverySlot>("now");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("cod");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  const preview = useMemo(() => {
    const parsedQty = Number(quantity);
    const safeQty =
      Number.isInteger(parsedQty) && parsedQty >= 1 && parsedQty <= 100 ? parsedQty : 1;
    return calculateTotal(safeQty, supplier.can_price, supplier.delivery_fee);
  }, [quantity, supplier.can_price, supplier.delivery_fee]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");

    const parsed = createOrderSchema.safeParse({
      supplierId: supplier.id,
      quantity,
      deliveryAddress,
      slot,
      paymentMode,
    });

    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const submitFn = onSubmitOrder ?? createOrderAction;
      const result = await submitFn(parsed.data);

      if (!result.ok) {
        setFormError(result.error ?? tr("errorGeneric"));
        return;
      }

      router.push("/orders");
      router.refresh();
    } catch (err) {
      setFormError(toSafeErrorMessage(err, "OrderForm.submit", tr("errorGeneric")));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href="/find"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-sky-800 hover:text-sky-950"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{tr("backToFind")}</span>
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="border-b border-slate-100 pb-5">
          <h1 className="text-2xl font-bold text-slate-900">{tr("orderPageTitle")}</h1>
          <p className="mt-1 text-sm text-slate-600">{tr("orderPageSubtitle")}</p>
          <div className="mt-3 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-950">
            <p className="font-bold">{supplier.name}</p>
            <p className="text-xs text-sky-900">{supplier.address}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
          {formError ? <ErrorBanner message={formError} /> : null}

          <div>
            <label htmlFor="order-quantity" className="block text-sm font-semibold text-slate-800">
              {tr("quantityLabel")}
            </label>
            <input
              id="order-quantity"
              name="quantity"
              type="number"
              min={1}
              max={100}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              aria-invalid={Boolean(fieldErrors.quantity)}
              aria-describedby={fieldErrors.quantity ? "err-order-qty" : undefined}
              className="mt-1.5 min-h-11 w-full max-w-40 rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
            />
            {fieldErrors.quantity ? (
              <p id="err-order-qty" role="alert" className="mt-1 text-xs font-medium text-rose-700">
                {fieldErrors.quantity}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="order-address" className="block text-sm font-semibold text-slate-800">
              {tr("deliveryAddressLabel")}
            </label>
            <textarea
              id="order-address"
              name="deliveryAddress"
              rows={3}
              required
              placeholder={tr("deliveryAddressPlaceholder")}
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              aria-invalid={Boolean(fieldErrors.deliveryAddress)}
              aria-describedby={fieldErrors.deliveryAddress ? "err-order-address" : undefined}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
            {fieldErrors.deliveryAddress ? (
              <p
                id="err-order-address"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-700"
              >
                {fieldErrors.deliveryAddress}
              </p>
            ) : null}
          </div>

          <fieldset>
            <legend className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
              <Clock className="h-4 w-4 text-sky-700" aria-hidden="true" />
              <span>{tr("slotLabel")}</span>
            </legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {(
                [
                  { id: "now", label: tr("slotNow") },
                  { id: "morning", label: tr("slotMorning") },
                  { id: "evening", label: tr("slotEvening") },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSlot(option.id)}
                  aria-pressed={slot === option.id}
                  className={`min-h-11 rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    slot === option.id
                      ? "border-sky-700 bg-sky-50 text-sky-950 ring-1 ring-sky-700"
                      : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold text-slate-800">
              {tr("paymentModeLabel")}
            </legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMode("cod")}
                aria-pressed={paymentMode === "cod"}
                className={`flex min-h-12 items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  paymentMode === "cod"
                    ? "border-sky-700 bg-sky-50 text-sky-950 ring-1 ring-sky-700"
                    : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                }`}
              >
                <Banknote className="h-4 w-4 text-sky-700" aria-hidden="true" />
                <span>{tr("paymentCod")}</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMode("upi")}
                aria-pressed={paymentMode === "upi"}
                className={`flex min-h-12 items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  paymentMode === "upi"
                    ? "border-sky-700 bg-sky-50 text-sky-950 ring-1 ring-sky-700"
                    : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                }`}
              >
                <Smartphone className="h-4 w-4 text-sky-700" aria-hidden="true" />
                <span>{tr("paymentUpi")}</span>
              </button>
            </div>
          </fieldset>

          {/* Live price summary */}
          <section
            aria-label={tr("priceBreakdown")}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
          >
            <h2 className="text-sm font-bold text-slate-900">{tr("priceBreakdown")}</h2>
            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-700">
                <dt>{tr("cansSubtotal")}</dt>
                <dd className="font-semibold">{formatCurrency(preview.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-700">
                <dt>{tr("deliveryFeeLabel")}</dt>
                <dd className="font-semibold">
                  {preview.deliveryFee === 0
                    ? tr("freeDelivery")
                    : formatCurrency(preview.deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                <dt>{tr("totalEstimate")}</dt>
                <dd data-testid="live-total-preview">{formatCurrency(preview.total)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-slate-600">{tr("serverPriceNote")}</p>
          </section>

          <button
            type="submit"
            disabled={submitting || !supplier.is_available}
            className="min-h-12 w-full rounded-xl bg-sky-700 px-6 py-3 text-base font-semibold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? tr("placingOrder") : tr("placeOrderBtn")}
          </button>
        </form>
      </div>
    </div>
  );
}
