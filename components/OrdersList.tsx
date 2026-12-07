"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Package, Radio, Star, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/format";
import { createReviewSchema } from "@/lib/validators";
import { useLocale } from "@/hooks/useLocale";
import { cancelOrderAction, submitReviewAction } from "@/app/customer/actions";
import type { OrderRow } from "@/types/database";
import { StatusBadge } from "./StatusBadge";
import { EmptyState } from "./EmptyState";
import { ErrorBanner } from "./ErrorBanner";
import { FormattedDate } from "./FormattedDate";

export interface ExistingReviewSummary {
  order_id: string;
  rating: number;
  comment: string | null;
}

interface OrdersListProps {
  customerId: string;
  initialOrders: OrderRow[];
  supplierNames: Record<string, string>;
  initialReviews: ExistingReviewSummary[];
}

const PAGE_SIZE = 10;

/**
 * Customer order history list with Supabase Realtime status updates,
 * cancellation for 'placed' orders, and review submission for 'delivered' orders.
 */
export function OrdersList({
  customerId,
  initialOrders,
  supplierNames,
  initialReviews,
}: OrdersListProps) {
  const { tr, locale } = useLocale();
  const [orders, setOrders] = useState<OrderRow[]>(initialOrders);
  const [reviewsByOrder, setReviewsByOrder] = useState<Record<string, ExistingReviewSummary>>(
    () => {
      const map: Record<string, ExistingReviewSummary> = {};
      for (const rev of initialReviews) {
        map[rev.order_id] = rev;
      }
      return map;
    }
  );
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [statusAnnouncement, setStatusAnnouncement] = useState<string>("");
  const [page, setPage] = useState<number>(1);

  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { rating: number; comment: string; busy: boolean; error: string }>
  >({});

  useEffect(() => {
    let mounted = true;
    try {
      const supabase = createClient();
      const channel = supabase
        .channel(`customer-orders-${customerId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "orders",
            filter: `customer_id=eq.${customerId}`,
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
              setStatusAnnouncement(`Order status updated to ${updated.status}`);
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
  }, [customerId]);

  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));
  const pagedOrders = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return orders.slice(start, start + PAGE_SIZE);
  }, [orders, page]);

  const handleCancel = async (orderId: string) => {
    setErrorMsg("");
    setCancellingId(orderId);
    const result = await cancelOrderAction(orderId);
    setCancellingId(null);

    if (!result.ok) {
      setErrorMsg(result.error ?? tr("errorGeneric"));
      return;
    }

    setOrders((prev) =>
      prev.map((item) => (item.id === orderId ? { ...item, status: "cancelled" } : item))
    );
    setStatusAnnouncement("Order cancelled.");
  };

  const getDraft = (orderId: string) =>
    reviewDrafts[orderId] ?? { rating: 5, comment: "", busy: false, error: "" };

  const updateDraft = (
    orderId: string,
    patch: Partial<{ rating: number; comment: string; busy: boolean; error: string }>
  ) => {
    setReviewDrafts((prev) => ({
      ...prev,
      [orderId]: { ...getDraft(orderId), ...patch },
    }));
  };

  const handleReviewSubmit = async (event: React.FormEvent<HTMLFormElement>, order: OrderRow) => {
    event.preventDefault();
    const draft = getDraft(order.id);
    const parsed = createReviewSchema.safeParse({
      orderId: order.id,
      supplierId: order.supplier_id,
      rating: draft.rating,
      comment: draft.comment,
    });

    if (!parsed.success) {
      updateDraft(order.id, {
        error: parsed.error.issues[0]?.message ?? tr("errorGeneric"),
      });
      return;
    }

    updateDraft(order.id, { busy: true, error: "" });
    const result = await submitReviewAction(parsed.data);

    if (!result.ok) {
      updateDraft(order.id, { busy: false, error: result.error ?? tr("errorGeneric") });
      return;
    }

    setReviewsByOrder((prev) => ({
      ...prev,
      [order.id]: {
        order_id: order.id,
        rating: parsed.data.rating,
        comment: parsed.data.comment || null,
      },
    }));
    updateDraft(order.id, { busy: false, error: "" });
    setStatusAnnouncement(tr("reviewSubmitted"));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{tr("ordersTitle")}</h1>
          <p className="mt-1 text-sm text-slate-600">{tr("ordersSubtitle")}</p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-900">
          <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-700" aria-hidden="true" />
          <span>{tr("liveUpdatesBadge")}</span>
        </span>
      </div>

      <p className="sr-only" aria-live="polite">
        {statusAnnouncement}
      </p>

      {errorMsg ? (
        <div className="mt-4">
          <ErrorBanner message={errorMsg} />
        </div>
      ) : null}

      <div className="mt-6">
        {orders.length === 0 ? (
          <EmptyState
            icon={<Package className="h-7 w-7" />}
            title={tr("noOrdersTitle")}
            description={tr("noOrdersDesc")}
            actionLabel={tr("navFindWater")}
            actionHref="/find"
          />
        ) : (
          <div className="space-y-4">
            {pagedOrders.map((order) => {
              const existingReview = reviewsByOrder[order.id];
              const draft = getDraft(order.id);
              const supplierName = supplierNames[order.supplier_id] ?? "Verified Water Plant";

              return (
                <article
                  key={order.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-base font-bold text-slate-900">{supplierName}</h2>
                        <StatusBadge status={order.status} locale={locale} />
                      </div>
                      <p className="mt-1.5 text-sm text-slate-700">
                        {order.quantity} × 20L {tr("qtyCans")} ·{" "}
                        <span className="font-bold">{formatCurrency(order.total_amount)}</span> ·{" "}
                        <span className="uppercase">{order.payment_mode}</span> ({order.slot})
                      </p>
                      <p className="mt-1 text-sm text-slate-600">{order.delivery_address}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        <FormattedDate isoDate={order.created_at} />
                      </p>
                    </div>

                    {order.status === "placed" ? (
                      <button
                        type="button"
                        disabled={cancellingId === order.id}
                        onClick={() => handleCancel(order.id)}
                        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-4 text-sm font-semibold text-rose-900 transition hover:bg-rose-100 disabled:opacity-60"
                      >
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {cancellingId === order.id ? tr("cancelling") : tr("cancelOrder")}
                        </span>
                      </button>
                    ) : null}
                  </div>

                  {/* Review section for delivered orders */}
                  {order.status === "delivered" ? (
                    <div className="mt-4 border-t border-slate-100 pt-4">
                      {existingReview ? (
                        <div className="flex flex-wrap items-center gap-2 text-sm text-emerald-900">
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Star
                              className="h-4 w-4 fill-amber-400 text-amber-500"
                              aria-hidden="true"
                            />
                            {tr("reviewedLabel")}: {existingReview.rating}/5
                          </span>
                          {existingReview.comment ? (
                            <span className="text-slate-600">— {existingReview.comment}</span>
                          ) : null}
                        </div>
                      ) : (
                        <form
                          onSubmit={(e) => handleReviewSubmit(e, order)}
                          className="space-y-3 rounded-xl bg-slate-50 p-4"
                        >
                          <p className="text-sm font-bold text-slate-900">{tr("leaveReview")}</p>

                          {draft.error ? <ErrorBanner message={draft.error} /> : null}

                          <div className="grid gap-3 sm:grid-cols-4">
                            <div>
                              <label
                                htmlFor={`rating-${order.id}`}
                                className="block text-xs font-semibold text-slate-700"
                              >
                                {tr("ratingLabel")}
                              </label>
                              <select
                                id={`rating-${order.id}`}
                                value={draft.rating}
                                onChange={(e) =>
                                  updateDraft(order.id, { rating: Number(e.target.value) })
                                }
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
                              >
                                <option value={5}>5 ★</option>
                                <option value={4}>4 ★</option>
                                <option value={3}>3 ★</option>
                                <option value={2}>2 ★</option>
                                <option value={1}>1 ★</option>
                              </select>
                            </div>

                            <div className="sm:col-span-3">
                              <label
                                htmlFor={`comment-${order.id}`}
                                className="block text-xs font-semibold text-slate-700"
                              >
                                {tr("commentLabel")}
                              </label>
                              <input
                                id={`comment-${order.id}`}
                                type="text"
                                maxLength={500}
                                placeholder={tr("commentPlaceholder")}
                                value={draft.comment}
                                onChange={(e) => updateDraft(order.id, { comment: e.target.value })}
                                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
                              />
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={draft.busy}
                            className="inline-flex min-h-11 items-center rounded-xl bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
                          >
                            {draft.busy ? tr("submittingReview") : tr("submitReview")}
                          </button>
                        </form>
                      )}
                    </div>
                  ) : null}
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
      </div>
    </div>
  );
}
