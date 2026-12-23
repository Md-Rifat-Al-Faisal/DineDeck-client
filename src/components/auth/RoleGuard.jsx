"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function RoleGuard({ allowedRoles, children }) {
  const { user, loading, authStatus, authError, refreshUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [retrying, setRetrying] = useState(false);

  const isTemporaryError = authStatus === "error" && !user;
  const isUnauthenticated =
    !loading && !isTemporaryError && authStatus === "unauthenticated" && !user;
  const isUnauthorized =
    !loading &&
    Boolean(user) &&
    Boolean(allowedRoles?.length) &&
    !allowedRoles.includes(user.role);

  useEffect(() => {
    if (isUnauthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/")}`);
    } else if (isUnauthorized) {
      router.replace("/unauthorized");
    }
  }, [isUnauthenticated, isUnauthorized, pathname, router]);

  async function handleRetry() {
    setRetrying(true);
    try {
      await refreshUser();
    } finally {
      setRetrying(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center px-6 py-16">
        <div className="w-full max-w-2xl space-y-5">
          <div className="space-y-2.5">
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-4 w-72" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (isTemporaryError) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center px-4 py-16">
        <Card className="w-full max-w-md border-border/80 shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 pt-6 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-status-warning-soft text-status-warning">
              <AlertCircle className="size-5" />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Session Verification Delayed
              </h2>
              <p className="text-sm text-muted-foreground">
                {authError ||
                  "We could not reach the server to verify your session. Your login has not been cleared."}
              </p>
            </div>
            <Button
              type="button"
              onClick={handleRetry}
              disabled={retrying}
              className="gap-2"
            >
              {retrying ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <RefreshCw className="size-4" />
              )}
              {retrying ? "Checking session..." : "Retry Session Check"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isUnauthenticated || isUnauthorized) {
    return null;
  }

  return children;
}

export default RoleGuard;
