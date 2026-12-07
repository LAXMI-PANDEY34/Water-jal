"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Inbox, Settings, Truck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/format";
import { useLocale } from "@/hooks/useLocale";
import type { OrderRow, OrderStatus } from "@/types/database";
import {
  toggleSupplierAvailabilityAction,
  updateSupplierOrderStatusAction,
} from "@/app/supplier/actions";
import { StatusBadge } from "./StatusBadge";
import { EmptyState } from "./EmptyState";
import { ErrorBanner } from "./ErrorBanner";
import { FormattedDate } from "./FormattedDate";

export interface SupplierSummary {
  id: string;
  name: string;
  address: string;
  is_available: boolean;
}

interface SupplierDashboardProps {
  supplier: SupplierSummary | null;
  initialOrders: OrderRow[];
}

const PAGE_SIZE = 10;

/**
 * Interactive supplier order queue with Realtime updates, status transition buttons,
 * availability toggle, and earnings summary.
 */
export function SupplierDashboard({ supplier, initialOrders }: SupplierDashboardProps) {
  const { tr, locale } = useLocale();
  const [orders, setOrders] = useState<OrderRow[]>(initialOrders);
  const [isAvailable, setIsAvailable] = useState<boolean>(supplier?.is_available ?? true);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [togglingAvailability, setTogglingAvailability] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!supplier) return;
    let mounted = true;

    try {
      const supabase = createClient();
      const channel = supabase
        .channel(`supplier-orders-${supplier.id}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "orders",
            filter: `supplier_id=eq.${supplier.id}`,
          },
          (payload) => {
            if (!mounted) return;
            if (payload.eventType === "INSERT") {
              const inserted = payload.new as OrderRow;
              setOrders((prev) =>
                prev.some((item) => item.id === inserted.id) ? prev : [inserted, ...prev]
              );
            } else if (payload.eventType === "UPDATE") {
              const updated = payload.new as OrderRow;
              setOrders((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
            }
          }
        )
        .subscribe();

      return () => {
        mounted = false;
        void supabase.removeChannel(channel);
      };
    } catch {
      return undefined;
    }
  }, [supplier]);

  const metrics = useMemo(() => {
    let deliveredCount = 0;
    let earnings = 0;
    let activeQueue = 0;

    for (const order of orders) {
      if (order.status === "delivered") {
        deliveredCount += 1;
        earnings += Number(order.total_amount ?? 0);
      } else if (
        order.status === "placed" ||
        order.status === "accepted" ||
        order.status === "out_for_delivery"
      ) {
        activeQueue += 1;
      }
    }

    return {
      total: orders.length,
      deliveredCount,
      earnings,
      activeQueue,
    };
  }, [orders]);

  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));
  const pagedOrders = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return orders.slice(start, start + PAGE_SIZE);
  }, [orders, page]);

  if (!supplier) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <EmptyState
          icon={<Settings className="h-7 w-7" />}
          title={tr("setupRequiredTitle")}
          description={tr("setupRequiredDesc")}
          actionLabel={tr("goToSetup")}
          actionHref="/supplier/setup"
        />
      </div>
    );
  }

  const handleToggleAvailability = async () => {
    setErrorMessage("");
    const nextValue = !isAvailable;
    setTogglingAvailability(true);
    const result = await toggleSupplierAvailabilityAction(supplier.id, nextValue);
    setTogglingAvailability(false);

    if (!result.ok) {
      setErrorMessage(result.error ?? tr("errorGeneric"));
      return;
    }
    setIsAvailable(nextValue);
  };

  const handleStatusUpdate = async (orderId: string, nextStatus: OrderStatus) => {
    setErrorMessage("");
    setBusyOrderId(orderId);
    const result = await updateSupplierOrderStatusAction(orderId, nextStatus);
    setBusyOrderId(null);

    if (!result.ok) {
      setErrorMessage(result.error ?? tr("errorGeneric"));
      return;
    }

    setOrders((prev) =>
      prev.map((item) => (item.id === orderId ? { ...item, status: nextStatus } : item))
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{tr("supplierDashTitle")}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {supplier.name} — {supplier.address}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleToggleAvailability}
            disabled={togglingAvailability}
            aria-pressed={isAvailable}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition ${
              isAvailable
                ? "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                : "border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200"
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isAvailable ? "bg-emerald-600" : "bg-slate-500"
              }`}
              aria-hidden="true"
            />
            <span>
              {tr("availabilityLabel")}:{" "}
              {isAvailable ? tr("availabilityOpen") : tr("availabilityClosed")}
            </span>
          </button>

          <Link
            href="/supplier/setup"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>{tr("editPlantLink")}</span>
          </Link>
        </div>
      </div>

      {errorMessage ? (
        <div className="mt-4">
          <ErrorBanner message={errorMessage} />
        </div>
      ) : null}

      {/* Summary KPIs */}
      <section aria-label="Order metrics" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            {tr("totalOrdersLabel")}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{metrics.total}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            {tr("pendingOrdersLabel")}
          </p>
          <p className="mt-2 text-2xl font-bold text-sky-800">{metrics.activeQueue}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            {tr("deliveredOrdersLabel")}
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-800">{metrics.deliveredCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            {tr("totalEarningsLabel")}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatCurrency(metrics.earnings)}
          </p>
        </div>
      </section>

      {/* Orders list */}
      <section aria-label="Incoming orders" className="mt-8">
        {orders.length === 0 ? (
          <EmptyState
            icon={<Inbox className="h-7 w-7" />}
            title={tr("noIncomingOrdersTitle")}
            description={tr("noIncomingOrdersDesc")}
          />
        ) : (
          <div className="space-y-4">
            {pagedOrders.map((order) => {
              const isBusy = busyOrderId === order.id;
              return (
                <article
                  key={order.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-center"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusBadge status={order.status} locale={locale} />
                      <span className="text-sm font-bold text-slate-900">
                        {order.quantity} × 20L ({formatCurrency(order.total_amount)})
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase text-slate-700">
                        {order.payment_mode} · {order.slot}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{order.delivery_address}</p>
                    <p className="text-xs text-slate-500">
                      <FormattedDate isoDate={order.created_at} />
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === "placed" ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusUpdate(order.id, "accepted")}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>{tr("acceptOrder")}</span>
                      </button>
                    ) : null}

                    {order.status === "accepted" ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusUpdate(order.id, "out_for_delivery")}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-700 px-4 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
                      >
                        <Truck className="h-4 w-4" aria-hidden="true" />
                        <span>{tr("markOutForDelivery")}</span>
                      </button>
                    ) : null}

                    {order.status === "out_for_delivery" ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusUpdate(order.id, "delivered")}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>{tr("markDelivered")}</span>
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })}

            {totalPages > 1 ? (
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-sm font-medium text-slate-700">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
