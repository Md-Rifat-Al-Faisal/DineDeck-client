"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, LayoutDashboard, Receipt } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiGet } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function PaymentSuccessFallback() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-lg items-center justify-center px-4 py-12">
      <Card className="w-full border-border/80">
        <CardContent className="space-y-4 pt-6">
          <Skeleton className="mx-auto size-12 rounded-full" />
          <Skeleton className="mx-auto h-7 w-56" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </CardContent>
      </Card>
    </div>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const tranId = searchParams.get("tranId") || "";
  const bookingIdParam = searchParams.get("bookingId") || "";

  const targetKey =
    !authLoading && user && tranId ? `${user.id}:${tranId}` : "";

  const [verification, setVerification] = useState({
    key: "",
    payment: null,
    error: "",
  });

  useEffect(() => {
    if (!targetKey || !tranId) return;
    let active = true;

    async function verifyPayment() {
      try {
        const res = await apiGet(
          `/api/payments/transaction/${encodeURIComponent(tranId)}`,
          { auth: true }
        );
        if (!active) return;
        setVerification({
          key: targetKey,
          payment: res?.data || null,
          error: "",
        });
      } catch (err) {
        if (!active) return;
        setVerification({
          key: targetKey,
          payment: null,
          error: err?.message || "Unable to verify transaction record.",
        });
      }
    }

    verifyPayment();

    return () => {
      active = false;
    };
  }, [targetKey, tranId]);

  const verifying = Boolean(tranId) && (authLoading || (Boolean(targetKey) && verification.key !== targetKey));
  const verifiedPayment =
    targetKey && verification.key === targetKey ? verification.payment : null;

  const resolvedBookingId = verifiedPayment?.bookingId || bookingIdParam;
  const bookingDetailsHref = resolvedBookingId
    ? `/dashboard/customer/bookings/${resolvedBookingId}`
    : "/dashboard/customer/bookings";

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-lg items-center justify-center px-4 py-12">
      <Card className="w-full border-border/80 shadow-sm">
        <CardHeader className="items-center space-y-3 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-8" />
          </div>
          <Badge
            variant="outline"
            className="mx-auto border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
          >
            SSLCommerz Payment Verified
          </Badge>
          <CardTitle className="font-serif text-2xl font-semibold">
            Payment Successful
          </CardTitle>
          <CardDescription>
            Thank you! Your catering settlement has been verified and recorded.
            You can now leave a verified customer review on your booking page.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {verifying ? (
            <div className="space-y-2.5 rounded-xl border border-border/80 bg-secondary/30 p-4">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : (
            <div className="space-y-2.5 rounded-xl border border-border/80 bg-secondary/35 p-4 text-sm">
              {verifiedPayment?.packageNameSnapshot ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Package</span>
                  <span className="font-medium text-foreground">
                    {verifiedPayment.packageNameSnapshot}
                  </span>
                </div>
              ) : null}

              {verifiedPayment?.amount !== undefined ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Verified Amount</span>
                  <span className="font-serif text-base font-bold text-foreground">
                    ৳{Number(verifiedPayment.amount || 0).toLocaleString()}
                  </span>
                </div>
              ) : null}

              {(verifiedPayment?.transactionId || tranId) ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <span className="font-mono text-xs font-medium text-foreground">
                    {verifiedPayment?.transactionId || tranId}
                  </span>
                </div>
              ) : null}

              {verifiedPayment?.cardType ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Payment Method</span>
                  <span className="text-foreground">
                    {verifiedPayment.cardType}
                  </span>
                </div>
              ) : null}

              {!authLoading && !user && tranId ? (
                <p className="pt-1 text-xs text-muted-foreground">
                  Sign in to view the full verified receipt and booking details.
                </p>
              ) : null}

              {verification.key === targetKey && verification.error ? (
                <p className="pt-1 text-xs text-destructive">
                  {verification.error}
                </p>
              ) : null}
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-2.5 sm:flex-row">
          {authLoading ? (
            <Skeleton className="h-10 w-full rounded-lg" />
          ) : user ? (
            <>
              <Link
                href={bookingDetailsHref}
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  className: "w-full sm:flex-1",
                })}
              >
                <Receipt className="size-4" />
                Booking Details
              </Link>
              <Link
                href="/dashboard/customer"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "w-full sm:flex-1",
                })}
              >
                <LayoutDashboard className="size-4" />
                Customer Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link
                href={`/login?next=${encodeURIComponent(bookingDetailsHref)}`}
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  className: "w-full sm:flex-1",
                })}
              >
                <Receipt className="size-4" />
                Sign In to View Receipt
              </Link>
              <Link
                href="/"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "w-full sm:flex-1",
                })}
              >
                <LayoutDashboard className="size-4" />
                Back to Home
              </Link>
            </>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentSuccessFallback />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
