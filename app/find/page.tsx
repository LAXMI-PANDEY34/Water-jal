import { Suspense } from "react";
import { connection } from "next/server";
import { FindSuppliersView } from "@/components/FindSuppliersView";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

async function FindLoader() {
  await connection();
  return <FindSuppliersView />;
}

export default function FindPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <LoadingSkeleton count={3} label="Loading nearby suppliers" />
        </div>
      }
    >
      <FindLoader />
    </Suspense>
  );
}
