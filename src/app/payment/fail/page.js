"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getStatusBadgeClass } from "@/lib/ui-theme";

const REASON_MESSAGES = {
  verification_failed:
    "SSLCommerz payment validation could not confirm this transaction.",
  invalid_callback:
    "The payment gateway callback returned incomplete or unrecognized parameters.",
  transaction_refunded:
    "This transaction was previously refunded and cannot be re-settled.",
};

function PaymentFailFallback() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-lg items-center justify-center px-4 py-12">
      <Card className="w-full border-border/80">
        <CardContent className="space-y-4 pt-6">
          <Skeleton className="mx-auto size-12 rounded-full" />
          <Skeleton className="mx-auto h-7 w-56" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </CardContent>
      </Card>
    </div>
  );
}

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const tranId = searchParams.get("tranId") || "";
  const bookingId = searchParams.get("bookingId") || "";
  const reason = searchParams.get("reason") || "";
  const retryHref = bookingId
    ? `/dashboard/customer/bookings/${encodeURIComponent(bookingId)}`
    : "/dashboard/customer/bookings";

  const reasonText =
    REASON_MESSAGES[reason] ||
    (reason
      ? `Gateway reported: ${reason.replace(/_/g, " ")}`
      : "The payment gateway declined or could not complete your transaction.");

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-lg items-center justify-center px-4 py-12">
      <Card className="w-full border-border/80 bg-card shadow-md">
        <CardHeader className="items-center space-y-3 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-status-danger-soft text-status-danger">
            <AlertTriangle className="size-7" />
          </div>
          <Badge
            variant="outline"
            className={`mx-auto ${getStatusBadgeClass("failed")}`}
          >
            Transaction Unsuccessful
          </Badge>
          <h1 className="font-heading text-2xl font-semibold text-foreground">
            Payment Failed
          </h1>
          <CardDescription>{reasonText}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="space-y-2 rounded-xl border border-border/80 bg-secondary/45 p-4 text-sm">
            {tranId ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Transaction ID</span>
                <span className="font-mono text-xs font-medium text-foreground">
                  {tranId}
                </span>
              </div>
            ) : null}
            <p className="text-xs leading-relaxed text-muted-foreground">
              No verified payment was recorded against your booking. You can
              safely re-initiate SSLCommerz checkout anytime from your completed
              booking details page.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-2.5 sm:flex-row">
          {authLoading ? (
            <Skeleton className="h-11 w-full rounded-lg" />
          ) : (
            <>
              <Link
                href={
                  user
                    ? retryHref
                    : `/login?next=${encodeURIComponent(retryHref)}`
                }
                className={buttonVariants({
                  variant: "terracotta",
                  size: "lg",
                  className: "w-full sm:flex-1",
                })}
              >
                <RotateCcw className="size-4" />
                {user ? "Retry from My Bookings" : "Sign In to Retry"}
              </Link>
              <Link
                href={user ? "/dashboard/customer" : "/"}
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "w-full sm:flex-1",
                })}
              >
                <ArrowLeft className="size-4" />
                {user ? "Dashboard" : "Back to Home"}
              </Link>
            </>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<PaymentFailFallback />}>
      <PaymentFailContent />
    </Suspense>
  );
}
