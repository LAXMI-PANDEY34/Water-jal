import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Droplets } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { toSafeErrorMessage } from "@/lib/errors";
import { OrderForm, type OrderSupplierInfo } from "@/components/OrderForm";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { EmptyState } from "@/components/EmptyState";
import { ErrorBanner } from "@/components/ErrorBanner";

type LoadOrderPageResult =
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "not_found" }
  | { status: "ok"; supplier: OrderSupplierInfo };

async function loadOrderPageData(supplierId: string): Promise<LoadOrderPageResult> {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { status: "unauthenticated" };
    }

    const { data: supplier, error } = await supabase
      .from("suppliers")
      .select("id, name, address, can_price, delivery_fee, is_available")
      .eq("id", supplierId)
      .maybeSingle();

    if (error) {
      return {
        status: "error",
        message: toSafeErrorMessage(error, "loadOrderPageData.supplier"),
      };
    }

    if (!supplier) {
      return { status: "not_found" };
    }

    return {
      status: "ok",
      supplier: {
        id: supplier.id,
        name: supplier.name,
        address: supplier.address,
        can_price: supplier.can_price,
        delivery_fee: supplier.delivery_fee,
        is_available: supplier.is_available,
      },
    };
  } catch (err) {
    return {
      status: "error",
      message: toSafeErrorMessage(err, "loadOrderPageData"),
    };
  }
}

async function OrderPageLoader({ params }: { params: Promise<{ supplierId: string }> }) {
  await connection();
  const { supplierId } = await params;
  const result = await loadOrderPageData(supplierId);

  if (result.status === "unauthenticated") {
    redirect(`/login?redirectTo=/order/${encodeURIComponent(supplierId)}`);
  }

  if (result.status === "error") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <ErrorBanner message={result.message} />
      </div>
    );
  }

  if (result.status === "not_found") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <EmptyState
          icon={<Droplets className="h-7 w-7" />}
          title="Supplier not found"
          description="This water plant may no longer be available. Choose another verified supplier nearby."
          actionLabel="Back to suppliers"
          actionHref="/find"
        />
      </div>
    );
  }

  return <OrderForm supplier={result.supplier} />;
}

export default function OrderPage({ params }: { params: Promise<{ supplierId: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-10">
          <LoadingSkeleton count={1} label="Loading order form" />
        </div>
      }
    >
      <OrderPageLoader params={params} />
    </Suspense>
  );
}
