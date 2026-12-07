import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { toSafeErrorMessage } from "@/lib/errors";
import { OrdersList, type ExistingReviewSummary } from "@/components/OrdersList";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ErrorBanner } from "@/components/ErrorBanner";
import type { OrderRow } from "@/types/database";

type LoadOrdersResult =
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | {
      status: "ok";
      customerId: string;
      orders: OrderRow[];
      supplierNames: Record<string, string>;
      reviews: ExistingReviewSummary[];
    };

async function loadOrdersData(): Promise<LoadOrdersResult> {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { status: "unauthenticated" };
    }

    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select(
        "id, customer_id, supplier_id, quantity, delivery_address, slot, payment_mode, status, total_amount, created_at"
      )
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (ordersError) {
      return {
        status: "error",
        message: toSafeErrorMessage(ordersError, "loadOrdersData.orders"),
      };
    }

    const orderRows = orders ?? [];
    const supplierIds = Array.from(new Set(orderRows.map((o) => o.supplier_id)));
    const supplierNames: Record<string, string> = {};

    if (supplierIds.length > 0) {
      const { data: suppliers, error: suppliersError } = await supabase
        .from("suppliers")
        .select("id, name")
        .in("id", supplierIds);

      if (suppliersError) {
        console.error("[Water-Jal:loadOrdersData.suppliers]", suppliersError);
      }

      for (const s of suppliers ?? []) {
        supplierNames[s.id] = s.name;
      }
    }

    const { data: reviews, error: reviewsError } = await supabase
      .from("reviews")
      .select("order_id, rating, comment")
      .eq("customer_id", user.id);

    if (reviewsError) {
      console.error("[Water-Jal:loadOrdersData.reviews]", reviewsError);
    }

    const existingReviews: ExistingReviewSummary[] = (reviews ?? []).map((r) => ({
      order_id: r.order_id,
      rating: r.rating,
      comment: r.comment,
    }));

    return {
      status: "ok",
      customerId: user.id,
      orders: orderRows,
      supplierNames,
      reviews: existingReviews,
    };
  } catch (err) {
    return {
      status: "error",
      message: toSafeErrorMessage(err, "loadOrdersData"),
    };
  }
}

async function OrdersLoader() {
  await connection();
  const result = await loadOrdersData();

  if (result.status === "unauthenticated") {
    redirect("/login?redirectTo=/orders");
  }

  if (result.status === "error") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <ErrorBanner message={result.message} />
      </div>
    );
  }

  return (
    <OrdersList
      customerId={result.customerId}
      initialOrders={result.orders}
      supplierNames={result.supplierNames}
      initialReviews={result.reviews}
    />
  );
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-10">
          <LoadingSkeleton count={3} label="Loading your orders" />
        </div>
      }
    >
      <OrdersLoader />
    </Suspense>
  );
}
