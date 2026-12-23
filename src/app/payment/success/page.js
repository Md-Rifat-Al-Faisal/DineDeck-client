"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  Loader2,
  Lock,
  Receipt,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiGet } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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

function formatDateTime(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const { user, loading: authLoading, authStatus } = useAuth();

  const tranId = (searchParams.get("tranId") || "").trim();
  const bookingIdParam = (searchParams.get("bookingId") || "").trim();

  const [reloadSeq, setReloadSeq] = useState(0);
  const targetKey =
    !authLoading && user && tranId ? `${user.id}:${tranId}:${reloadSeq}` : "";

  const [verification, setVerification] = useState({
    key: "",
    payment: null,
    error: "",
  });

  const verifyPayment = useCallback(async (key, transactionId) => {
    try {
      const res = await apiGet(
        `/api/payments/transaction/${encodeURIComponent(transactionId)}`,
        { auth: true }
      );
      setVerification({
        key,
        payment: res?.data || null,
        error: "",
      });
    } catch (err) {
      setVerification({
        key,
        payment: null,
        error: err?.message || "Unable to verify transaction record.",
      });
    }
  }, []);

  useEffect(() => {
    if (!targetKey || !tranId) return;
    let active = true;

    (async () => {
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
    })();

    return () => {
      active = false;
    };
  }, [targetKey, tranId, verifyPayment]);

  const isVerifying =
    Boolean(tranId) &&
    (authLoading || (Boolean(targetKey) && verification.key !== targetKey));

  const verifiedPayment =
    targetKey && verification.key === targetKey ? verification.payment : null;
  const verificationError =
    targetKey && verification.key === targetKey ? verification.error : "";

  const isConfirmedPaid = verifiedPayment?.status === "paid";
  const isPendingSettlement = verifiedPayment?.status === "pending";

  const resolvedBookingId = verifiedPayment?.bookingId || bookingIdParam;
  const bookingDetailsHref = resolvedBookingId
    ? `/dashboard/customer/bookings/${resolvedBookingId}`
    : "/dashboard/customer/bookings";

  const returnParams = new URLSearchParams();
  if (tranId) returnParams.set("tranId", tranId);
  if (bookingIdParam) returnParams.set("bookingId", bookingIdParam);
  const currentPagePath = `/payment/success${
    returnParams.toString() ? `?${returnParams.toString()}` : ""
  }`;

  let headerView;
  if (!tranId) {
    headerView = (
      <>
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400">
          <AlertTriangle className="size-7" />
        </div>
        <Badge variant="secondary" className="mx-auto">
          Missing Transaction ID
        </Badge>
        <CardTitle className="font-serif text-2xl font-semibold">
          No Payment Reference Found
        </CardTitle>
        <CardDescription>
          This page requires a valid transaction ID from SSLCommerz to verify
          your receipt. Check your bookings dashboard for your current payment
          status.
        </CardDescription>
      </>
    );
  } else if (isVerifying) {
    headerView = (
      <>
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Loader2 className="size-7 animate-spin" />
        </div>
        <Badge variant="secondary" className="mx-auto">
          Verifying Transaction
        </Badge>
        <CardTitle className="font-serif text-2xl font-semibold">
          Checking Payment Status...
        </CardTitle>
        <CardDescription>
          Please wait while we confirm your transaction status with our verified
          payment records.
        </CardDescription>
      </>
    );
  } else if (!user) {
    headerView = (
      <>
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400">
          <Lock className="size-7" />
        </div>
        <Badge variant="secondary" className="mx-auto">
          Sign-In Required
        </Badge>
        <CardTitle className="font-serif text-2xl font-semibold">
          Sign In to Verify Your Receipt
        </CardTitle>
        <CardDescription>
          {authStatus === "error"
            ? "We could not reach the session service right now. Sign in or retry to inspect your verified payment status."
            : "For your privacy, payment receipts are protected. Sign in to confirm whether this transaction has been settled."}
        </CardDescription>
      </>
    );
  } else if (isConfirmedPaid) {
    headerView = (
      <>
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
      </>
    );
  } else if (isPendingSettlement) {
    headerView = (
      <>
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400">
          <Clock className="size-7" />
        </div>
        <Badge
          variant="outline"
          className="mx-auto border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
        >
          Verification Pending
        </Badge>
        <CardTitle className="font-serif text-2xl font-semibold">
          Awaiting Gateway Confirmation
        </CardTitle>
        <CardDescription>
          Your transaction record is currently marked pending while SSLCommerz
          completes final validation. Click Recheck Status in a moment.
        </CardDescription>
      </>
    );
  } else {
    headerView = (
      <>
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/15 text-destructive">
          <AlertTriangle className="size-7" />
        </div>
        <Badge variant="destructive" className="mx-auto">
          {verifiedPayment?.status
            ? `Status: ${verifiedPayment.status.toUpperCase()}`
            : "Payment Unverified"}
        </Badge>
        <CardTitle className="font-serif text-2xl font-semibold">
          Payment Not Confirmed
        </CardTitle>
        <CardDescription>
          {verificationError ||
            `This transaction is currently marked "${
              verifiedPayment?.status || "unverified"
            }" rather than paid.`}
        </CardDescription>
      </>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-lg items-center justify-center px-4 py-12">
      <Card className="w-full border-border/80 shadow-sm">
        <CardHeader className="items-center space-y-3 text-center">
          {headerView}
        </CardHeader>

        <CardContent className="space-y-4">
          {isVerifying ? (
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
                  <span className="text-muted-foreground">
                    {isConfirmedPaid ? "Verified Amount" : "Transaction Amount"}
                  </span>
                  <span className="font-serif text-base font-bold text-foreground">
                    ৳{Number(verifiedPayment.amount || 0).toLocaleString()}{" "}
                    {verifiedPayment.currency || "BDT"}
                  </span>
                </div>
              ) : null}

              {verifiedPayment?.transactionId || tranId ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <span className="font-mono text-xs font-medium text-foreground">
                    {verifiedPayment?.transactionId || tranId}
                  </span>
                </div>
              ) : null}

              {verifiedPayment?.status ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Recorded Status</span>
                  <span className="font-medium capitalize text-foreground">
                    {verifiedPayment.status}
                  </span>
                </div>
              ) : null}

              {isConfirmedPaid &&
              (verifiedPayment?.cardType || verifiedPayment?.paymentMethod) ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Payment Method</span>
                  <span className="text-foreground">
                    {verifiedPayment.cardType || verifiedPayment.paymentMethod}
                  </span>
                </div>
              ) : null}

              {isConfirmedPaid && formatDateTime(verifiedPayment?.paidAt) ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Verified At</span>
                  <span className="text-xs text-foreground">
                    {formatDateTime(verifiedPayment.paidAt)}
                  </span>
                </div>
              ) : null}

              {!tranId ? (
                <p className="text-xs text-muted-foreground">
                  Open your completed booking from the Customer Dashboard to
                  view receipts or initiate payment.
                </p>
              ) : null}

              {!authLoading && !user && tranId ? (
                <p className="pt-1 text-xs text-muted-foreground">
                  Sign in to verify this transaction ID and access your booking
                  receipt.
                </p>
              ) : null}
            </div>
          )}

          {!isVerifying && user && tranId && !isConfirmedPaid ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="w-full gap-2"
              onClick={() => setReloadSeq((n) => n + 1)}
            >
              <RefreshCw className="size-3.5" />
              Recheck Payment Status
            </Button>
          ) : null}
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
                href="/dashboard/customer/payments"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "w-full sm:flex-1",
                })}
              >
                <LayoutDashboard className="size-4" />
                Payment History
              </Link>
            </>
          ) : (
            <>
              <Link
                href={`/login?next=${encodeURIComponent(currentPagePath)}`}
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  className: "w-full sm:flex-1",
                })}
              >
                <Receipt className="size-4" />
                Sign In to Verify Receipt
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
