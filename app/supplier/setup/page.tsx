import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { toSafeErrorMessage } from "@/lib/errors";
import { SupplierSetupForm, type SupplierInitialData } from "@/components/SupplierSetupForm";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ErrorBanner } from "@/components/ErrorBanner";

type LoadSetupResult =
  | { status: "unauthenticated" }
  | { status: "error"; message: string }
  | { status: "ok"; initialData: SupplierInitialData | null };

async function loadSupplierSetupData(): Promise<LoadSetupResult> {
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
      .select(
        "id, name, address, lat, lng, service_radius_km, can_price, delivery_fee, is_available"
      )
      .eq("owner_id", user.id)
      .maybeSingle();

    if (error) {
      return {
        status: "error",
        message: toSafeErrorMessage(error, "loadSupplierSetupData.supplier"),
      };
    }

    const initialData: SupplierInitialData | null = supplier
      ? {
          id: supplier.id,
          name: supplier.name,
          address: supplier.address,
          lat: supplier.lat,
          lng: supplier.lng,
          service_radius_km: supplier.service_radius_km,
          can_price: supplier.can_price,
          delivery_fee: supplier.delivery_fee,
          is_available: supplier.is_available,
        }
      : null;

    return { status: "ok", initialData };
  } catch (err) {
    return {
      status: "error",
      message: toSafeErrorMessage(err, "loadSupplierSetupData"),
    };
  }
}

async function SupplierSetupLoader() {
  await connection();
  const result = await loadSupplierSetupData();

  if (result.status === "unauthenticated") {
    redirect("/login?redirectTo=/supplier/setup");
  }

  if (result.status === "error") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <ErrorBanner message={result.message} />
      </div>
    );
  }

  return <SupplierSetupForm initialData={result.initialData} />;
}

export default function SupplierSetupPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-10">
          <LoadingSkeleton count={1} label="Loading supplier setup" />
        </div>
      }
    >
      <SupplierSetupLoader />
    </Suspense>
  );
}
