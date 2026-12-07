import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-12">
          <LoadingSkeleton count={1} label="Loading login form" />
        </div>
      }
    >
      <AuthForm mode="login" />
    </Suspense>
  );
}
