"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, XCircle } from "lucide-react";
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

function PaymentCancelFallback() {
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

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const tranId = searchParams.get("tranId") || "";
  const bookingId = searchParams.get("bookingId") || "";
  const bookingsHref = bookingId
    ? `/dashboard/customer/bookings/${encodeURIComponent(bookingId)}`
    : "/dashboard/customer/bookings";

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-lg items-center justify-center px-4 py-12">
      <Card className="w-full border-border/80 bg-card shadow-md">
        <CardHeader className="items-center space-y-3 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-status-warning-soft text-status-warning">
            <XCircle className="size-8" />
          </div>
          <Badge
            variant="outline"
            className={`mx-auto ${getStatusBadgeClass("pending")}`}
          >
            Checkout Cancelled
          </Badge>
          <h1 className="font-heading text-2xl font-semibold text-foreground">
            Payment Cancelled
          </h1>
          <CardDescription>
            You cancelled the SSLCommerz checkout session before completing
            payment.
          </CardDescription>
        </CardHeader>

        <CardContent>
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
              Your completed booking remains ready for settlement whenever you
              wish to proceed from your bookings dashboard.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-2.5 sm:flex-row">
          {authLoading ? (
            <Skeleton className="h-11 w-full rounded-lg" />
          ) : (
            <Link
              href={
                user
                  ? bookingsHref
                  : `/login?next=${encodeURIComponent(bookingsHref)}`
              }
              className={buttonVariants({
                variant: "default",
                size: "lg",
                className: "w-full",
              })}
            >
              <ArrowLeft className="size-4" />
              {user ? "Back to My Bookings" : "Sign In to View Bookings"}
            </Link>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<PaymentCancelFallback />}>
      <PaymentCancelContent />
    </Suspense>
  );
}
