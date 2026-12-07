import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { toSafeErrorMessage } from "@/lib/errors";
import { SupplierDashboard, type SupplierSummary } from "@/components/SupplierDashboard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ErrorBanner } from "@/components/ErrorBanner";
import type { OrderRow } from "@/types/database";

type LoadDashboardResult =
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ok"; supplier: SupplierSummary | null; orders: OrderRow[] };

async function loadSupplierDashboardData(): Promise<LoadDashboardResult> {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { status: "unauthenticated" };
    }

    const { data: supplier, error: supplierError } = await supabase
      .from("suppliers")
      .select("id, name, address, is_available")
      .eq("owner_id", user.id)
      .maybeSingle();

    if (supplierError) {
      return {
        status: "error",
        message: toSafeErrorMessage(supplierError, "loadSupplierDashboardData.supplier"),
      };
    }

    if (!supplier) {
      return { status: "ok", supplier: null, orders: [] };
    }

    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select(
        "id, customer_id, supplier_id, quantity, delivery_address, slot, payment_mode, status, total_amount, created_at"
      )
      .eq("supplier_id", supplier.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (ordersError) {
      return {
        status: "error",
        message: toSafeErrorMessage(ordersError, "loadSupplierDashboardData.orders"),
      };
    }

    return {
      status: "ok",
      supplier: {
        id: supplier.id,
        name: supplier.name,
        address: supplier.address,
        is_available: supplier.is_available,
      },
      orders: orders ?? [],
    };
  } catch (err) {
    return {
      status: "error",
      message: toSafeErrorMessage(err, "loadSupplierDashboardData"),
    };
  }
}

async function SupplierDashboardLoader() {
  await connection();
  const result = await loadSupplierDashboardData();

  if (result.status === "unauthenticated") {
    redirect("/login?redirectTo=/supplier/dashboard");
  }

  if (result.status === "error") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <ErrorBanner message={result.message} />
      </div>
    );
  }

  return <SupplierDashboard supplier={result.supplier} initialOrders={result.orders} />;
}

export default function SupplierDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <LoadingSkeleton count={3} label="Loading supplier dashboard" />
        </div>
      }
    >
      <SupplierDashboardLoader />
    </Suspense>
  );
}
