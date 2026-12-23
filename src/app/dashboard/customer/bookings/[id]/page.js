"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  Star,
  Users,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";
import { cn } from "cn";

const PROGRESS_STAGES = [
  {
    key: "confirmed",
    label: "Confirmed",
    caption: "Kitchen slot locked",
  },
  {
    key: "preparation",
    label: "Preparation",
    caption: "Sourcing & culinary prep",
  },
  {
    key: "in_progress",
    label: "In Progress",
    caption: "On-site catering service",
  },
  {
    key: "completed",
    label: "Completed",
    caption: "Ready for settlement",
  },
];

const STATUS_LABELS = {
  pending: "Pending Approval",
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  rejected: "Rejected",
};

const PAYMENT_LABELS = {
  unpaid: "Unpaid",
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

function formatDate(value, withTime = false) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString(
    "en-US",
    withTime
      ? {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        }
      : {
          year: "numeric",
          month: "short",
          day: "numeric",
        }
  );
}

function BookingDetailsSkeleton() {
  return (
    <div className={UI.page.dashboard}>
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-36 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-64 w-full rounded-xl lg:col-span-2" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}

function BookingDetailsContent() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "";

  const [booking, setBooking] = useState(null);
  const [existingReview, setExistingReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const [paying, setPaying] = useState(false);

  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [refreshingStatus, setRefreshingStatus] = useState(false);

  const fetchDetails = useCallback(async () => {
    if (!id) return null;
    const [bookingRes, reviewsRes] = await Promise.all([
      apiGet(`/api/bookings/${id}`, { auth: true }),
      apiGet("/api/reviews/mine", { auth: true }),
    ]);

    const bookingData = bookingRes?.data || null;
    const myReviews = Array.isArray(reviewsRes?.data) ? reviewsRes.data : [];
    const matchedReview =
      myReviews.find((r) => String(r.bookingId) === String(id)) || null;

    return { bookingData, matchedReview };
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function load() {
      try {
        const result = await fetchDetails();
        if (!active || !result) return;
        setBooking(result.bookingData);
        setExistingReview(result.matchedReview);
        setError("");
      } catch (err) {
        if (!active) return;
        const msg = err?.message || "Unable to load booking details.";
        setError(msg);
        toast.error(msg);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [id, fetchDetails]);

  useEffect(() => {
    if (!id || !booking) return;
    const isFinished =
      booking.status === "cancelled" ||
      booking.status === "rejected" ||
      (booking.status === "completed" && booking.paymentStatus === "paid");

    if (isFinished) return;

    const timer = setInterval(() => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState !== "visible"
      ) {
        return;
      }
      fetchDetails()
        .then((result) => {
          if (result?.bookingData) {
            setBooking(result.bookingData);
            setExistingReview(result.matchedReview);
          }
        })
        .catch(() => {});
    }, 30000);

    return () => clearInterval(timer);
  }, [id, booking, fetchDetails]);

  const handleManualRefresh = async () => {
    if (refreshingStatus) return;
    setRefreshingStatus(true);
    try {
      const result = await fetchDetails();
      if (result?.bookingData) {
        setBooking(result.bookingData);
        setExistingReview(result.matchedReview);
        toast.success("Booking progress refreshed.");
      }
    } catch (err) {
      toast.error(err?.message || "Could not refresh booking status.");
    } finally {
      setRefreshingStatus(false);
    }
  };

  if (loading) {
    return <BookingDetailsSkeleton />;
  }

  if (error || !booking) {
    return (
      <Card className={UI.card.empty}>
        <div className="mx-auto max-w-md space-y-3">
          <UtensilsCrossed className="mx-auto size-10 text-sage/70" />
          <h2 className="font-heading text-2xl font-semibold text-foreground">
            Booking Not Found
          </h2>
          <p className="text-sm text-muted-foreground">
            {error || "We could not load this booking record."}
          </p>
          <Link
            href="/dashboard/customer/bookings"
            className={buttonVariants({ variant: "default", size: "sm" })}
          >
            <ArrowLeft className="size-4" />
            Back to My Bookings
          </Link>
        </div>
      </Card>
    );
  }

  const stageIndex = PROGRESS_STAGES.findIndex((s) => s.key === booking.status);
  const isTerminalNegative =
    booking.status === "cancelled" || booking.status === "rejected";
  const canCancel = booking.status === "pending";
  const canPay =
    booking.status === "completed" && booking.paymentStatus !== "paid";
  const isCompletedAndPaid =
    booking.status === "completed" && booking.paymentStatus === "paid";

  const progressPercent =
    !isTerminalNegative && stageIndex >= 0
      ? Math.round(((stageIndex + 1) / PROGRESS_STAGES.length) * 100)
      : 0;

  const menuItems = Array.isArray(booking.menuItemsSnapshot)
    ? booking.menuItemsSnapshot
    : [];
  const statusHistory = Array.isArray(booking.statusHistory)
    ? booking.statusHistory
    : [];

  const handleConfirmCancel = async () => {
    setCancelling(true);
    try {
      await apiPatch(
        `/api/bookings/${id}/cancel`,
        { reason: cancelReason.trim() },
        { auth: true }
      );
      toast.success("Booking request cancelled.");
      setCancelOpen(false);
      setCancelReason("");
      const refreshed = await fetchDetails();
      if (refreshed) {
        setBooking(refreshed.bookingData);
        setExistingReview(refreshed.matchedReview);
      }
    } catch (err) {
      toast.error(err?.message || "Failed to cancel booking request.");
    } finally {
      setCancelling(false);
    }
  };

  const handlePayNow = async () => {
    setPaying(true);
    try {
      const res = await apiPost(
        "/api/payments/initiate",
        { bookingId: id },
        { auth: true }
      );
      const gatewayUrl = res?.data?.gatewayUrl;
      if (!gatewayUrl) {
        throw new Error("Payment gateway URL was not returned.");
      }
      window.location.href = gatewayUrl;
    } catch (err) {
      toast.error(err?.message || "Failed to initiate SSLCommerz payment.");
      setPaying(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    const trimmedComment = comment.trim();
    if (trimmedComment.length < 3) {
      toast.error("Please write a comment of at least 3 characters.");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await apiPost(
        "/api/reviews",
        {
          bookingId: id,
          rating,
          comment: trimmedComment,
        },
        { auth: true }
      );
      toast.success("Verified review submitted successfully!");
      setExistingReview(
        res?.data || {
          id: "submitted",
          bookingId: id,
          rating,
          comment: trimmedComment,
        }
      );
      setReviewOpen(false);
    } catch (err) {
      toast.error(err?.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className={UI.page.dashboard}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/customer/bookings"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="size-4" />
          Back to My Bookings
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={refreshingStatus}
            onClick={handleManualRefresh}
          >
            <RefreshCw
              className={cn("size-3.5", refreshingStatus && "animate-spin")}
            />
            Refresh Status
          </Button>
          {canCancel ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setCancelOpen(true)}
            >
              <XCircle className="size-4" />
              Cancel Request
            </Button>
          ) : null}

          {isCompletedAndPaid ? (
            existingReview ? (
              <Badge
                variant="outline"
                className={`h-7 gap-1.5 px-3 ${UI.badge.paid}`}
              >
                <CheckCircle2 className="size-3.5" />
                Review Submitted
              </Badge>
            ) : (
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => setReviewOpen(true)}
              >
                <Star className="size-4 text-gold" />
                Leave Verified Review
              </Button>
            )
          ) : null}
        </div>
      </div>

      {canPay ? (
        <Card className={UI.card.highlighted}>
          <CardContent className="flex flex-col justify-between gap-4 pt-1 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-forest">
                <ShieldCheck className="size-5 text-gold" />
                <p className="font-heading text-lg font-semibold text-foreground">
                  Event Completed — Ready for Settlement
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                Your catering service has been marked completed. Complete secure
                SSLCommerz checkout to settle your invoice and unlock verified
                reviews.
              </p>
            </div>
            <Button
              type="button"
              variant="terracotta"
              size="lg"
              onClick={handlePayNow}
              disabled={paying}
              className="shrink-0"
            >
              {paying ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Redirecting...
                </>
              ) : (
                <>
                  <CreditCard className="size-4" />
                  Pay Now (৳{Number(booking.totalAmount || 0).toLocaleString()})
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card className={UI.card.default}>
        <CardHeader className="space-y-3 border-b border-border/70 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {booking.categoryNameSnapshot ? (
                <Badge variant="secondary" className="text-forest">
                  {booking.categoryNameSnapshot}
                </Badge>
              ) : null}
              <Badge
                variant="outline"
                className={getStatusBadgeClass(booking.status)}
              >
                {STATUS_LABELS[booking.status] || booking.status}
              </Badge>
              <Badge
                variant="outline"
                className={getStatusBadgeClass(
                  booking.paymentStatus,
                  "unpaid"
                )}
              >
                Payment:{" "}
                {PAYMENT_LABELS[booking.paymentStatus] || booking.paymentStatus}
              </Badge>
            </div>
            <p className="font-mono text-xs text-muted-foreground">
              Booking #{booking.id.slice(-8).toUpperCase()}
            </p>
          </div>

          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <CardTitle className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
                {booking.packageNameSnapshot || "Catering Package"}
              </CardTitle>
              <CardDescription className="mt-1">
                Requested on {formatDate(booking.createdAt, true)}
              </CardDescription>
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Fixed Total Amount
              </p>
              <p className="font-heading text-2xl font-bold tabular-nums text-forest">
                ৳{Number(booking.totalAmount || 0).toLocaleString()}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          <div className="space-y-3.5 rounded-2xl border border-gold/30 bg-secondary/35 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-forest">
                  4-Stage Event Execution Timeline
                </h3>
              </div>
              {booking.status === "pending" ? (
                <Badge
                  variant="outline"
                  className="border-gold/45 bg-gold-soft text-forest"
                >
                  Awaiting Caterer Confirmation
                </Badge>
              ) : isTerminalNegative ? (
                <Badge
                  variant="outline"
                  className={getStatusBadgeClass(booking.status)}
                >
                  Booking {STATUS_LABELS[booking.status] || booking.status}
                </Badge>
              ) : (
                <span className="text-xs font-semibold tabular-nums text-forest">
                  Stage {stageIndex + 1} of {PROGRESS_STAGES.length} ·{" "}
                  {progressPercent}%
                </span>
              )}
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/80">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500 ease-out",
                  isTerminalNegative
                    ? "w-full bg-destructive/45"
                    : "bg-gradient-to-r from-forest via-forest to-gold"
                )}
                style={
                  isTerminalNegative
                    ? undefined
                    : { width: `${progressPercent}%` }
                }
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PROGRESS_STAGES.map((stage, idx) => {
                const reached = !isTerminalNegative && stageIndex >= idx;
                const completedStage =
                  !isTerminalNegative &&
                  (stageIndex > idx ||
                    (stageIndex === idx && stage.key === "completed"));
                const current = !isTerminalNegative && stageIndex === idx;
                return (
                  <div
                    key={stage.key}
                    className={cn(
                      "relative flex items-start gap-3 rounded-xl border p-3.5 transition-all",
                      current
                        ? "border-gold bg-card shadow-xs ring-2 ring-gold/30"
                        : reached
                          ? "border-forest/30 bg-forest/7 text-foreground"
                          : "border-border/80 bg-card/65 text-muted-foreground"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                        completedStage
                          ? "bg-forest text-gold"
                          : current
                            ? "border border-gold bg-gold-soft text-forest"
                            : "bg-secondary text-muted-foreground"
                      )}
                    >
                      {completedStage ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <p
                          className={cn(
                            "truncate text-sm font-semibold",
                            reached ? "text-forest" : "text-muted-foreground"
                          )}
                        >
                          {stage.label}
                        </p>
                        {current ? (
                          <span className="size-2 shrink-0 rounded-full bg-gold" />
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                        {stage.caption}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border/80 bg-secondary/35 p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Event Type
              </p>
              <p className="mt-1 font-medium text-foreground">
                {booking.eventType || "—"}
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-secondary/35 p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Event Date
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-medium text-foreground">
                <CalendarDays className="size-4 shrink-0 text-forest" />
                {formatDate(booking.eventDate)}
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-secondary/35 p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Guest Count
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-medium tabular-nums text-foreground">
                <Users className="size-4 shrink-0 text-sage" />
                {booking.guestCount} guests (৳
                {Number(booking.pricePerPersonSnapshot || 0).toLocaleString()}
                /person)
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-secondary/35 p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Venue / Location
              </p>
              <p className="mt-1 inline-flex max-w-full items-center gap-1.5 font-medium text-foreground">
                <MapPin className="size-4 shrink-0 text-terracotta" />
                <span className="truncate">{booking.location || "—"}</span>
              </p>
            </div>
          </div>

          {booking.specialInstructions ? (
            <div className="rounded-xl border border-border/80 bg-secondary/35 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Special Instructions
              </p>
              <p className="mt-1 break-words text-sm leading-relaxed text-foreground">
                {booking.specialInstructions}
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className={UI.card.default}>
            <CardHeader>
              <CardTitle className="font-heading text-lg">
                Immutable Menu Snapshot
              </CardTitle>
              <CardDescription>
                Locked dishes and courses guaranteed at booking creation
              </CardDescription>
            </CardHeader>
            <CardContent>
              {menuItems.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No embedded menu items recorded in this snapshot.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {menuItems.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="rounded-xl border border-border/80 bg-secondary/25 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-foreground">
                          {item.name}
                        </p>
                        {item.foodCategory ? (
                          <Badge
                            variant="secondary"
                            className="shrink-0 text-[11px]"
                          >
                            {item.foodCategory}
                          </Badge>
                        ) : null}
                      </div>
                      {item.description ? (
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className={UI.card.default}>
            <CardHeader>
              <CardTitle className="font-heading text-lg">
                Status History Timeline
              </CardTitle>
              <CardDescription>
                Complete audit trail of status transitions for this booking
              </CardDescription>
            </CardHeader>
            <CardContent>
              {statusHistory.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No timeline events recorded yet.
                </p>
              ) : (
                <ol className="relative ml-2 space-y-5 border-l border-gold/45 pl-5">
                  {statusHistory.map((entry, idx) => (
                    <li key={`${entry.status}-${idx}`} className="relative">
                      <span className="absolute -left-[25px] top-1 flex size-2.5 rounded-full bg-forest ring-4 ring-gold-soft" />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          className={getStatusBadgeClass(entry.status)}
                        >
                          {STATUS_LABELS[entry.status] || entry.status}
                        </Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3 text-gold" />
                          {formatDate(entry.timestamp, true)}
                        </span>
                      </div>
                      {entry.note ? (
                        <p className="mt-1.5 break-words text-sm text-muted-foreground">
                          {entry.note}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className={UI.card.default}>
            <CardHeader>
              <CardTitle className="font-heading text-lg">
                Caterer Information
              </CardTitle>
              <CardDescription>
                Assigned catering partner for your event
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 size-4 shrink-0 text-gold" />
                <div>
                  <p className="font-medium text-foreground">
                    {booking.manager?.businessName ||
                      booking.manager?.name ||
                      "Verified Catering Partner"}
                  </p>
                  {booking.manager?.businessName && booking.manager?.name ? (
                    <p className="text-xs text-muted-foreground">
                      Manager: {booking.manager.name}
                    </p>
                  ) : null}
                </div>
              </div>

              {booking.manager?.email ? (
                <p className="flex items-center gap-2.5 text-muted-foreground">
                  <Mail className="size-4 shrink-0 text-forest" />
                  <span className="truncate">{booking.manager.email}</span>
                </p>
              ) : null}

              {booking.manager?.phone ? (
                <p className="flex items-center gap-2.5 text-muted-foreground">
                  <Phone className="size-4 shrink-0 text-forest" />
                  <span>{booking.manager.phone}</span>
                </p>
              ) : null}
            </CardContent>
          </Card>

          {booking.payment ? (
            <Card className={UI.card.default}>
              <CardHeader>
                <CardTitle className="font-heading text-lg">
                  Payment Record
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <span className="break-all text-right font-mono text-xs font-medium text-foreground">
                    {booking.payment.transactionId}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-heading font-semibold tabular-nums text-forest">
                    ৳{Number(booking.payment.amount || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Status</span>
                  <Badge
                    variant="outline"
                    className={getStatusBadgeClass(
                      booking.payment.status,
                      "pending"
                    )}
                  >
                    {PAYMENT_LABELS[booking.payment.status] ||
                      booking.payment.status}
                  </Badge>
                </div>
                {booking.payment.paidAt ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-muted-foreground">Paid At</span>
                    <span className="text-xs text-foreground">
                      {formatDate(booking.payment.paidAt, true)}
                    </span>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          {existingReview ? (
            <Card className={UI.card.default}>
              <CardHeader>
                <CardTitle className="font-heading text-lg">
                  Your Verified Review
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={cn(
                        "size-4",
                        idx < Number(existingReview.rating || 0)
                          ? "fill-gold text-gold"
                          : "text-muted-foreground/30"
                      )}
                    />
                  ))}
                </div>
                <p className="break-words text-sm leading-relaxed text-muted-foreground">
                  {existingReview.comment}
                </p>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-forest">
              Cancel Booking Request?
            </DialogTitle>
            <DialogDescription>
              This pending booking request for{" "}
              <span className="font-medium text-foreground">
                {booking.packageNameSnapshot}
              </span>{" "}
              will be marked as cancelled.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="cancel-reason">Reason (Optional)</Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Let the caterer know why you are cancelling..."
              disabled={cancelling}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCancelOpen(false)}
              disabled={cancelling}
            >
              Keep Request
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmCancel}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling..." : "Confirm Cancel"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-forest">
              Leave Verified Review
            </DialogTitle>
            <DialogDescription>
              Share your experience with{" "}
              <span className="font-medium text-foreground">
                {booking.packageNameSnapshot}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div className="space-y-2">
              <Label>Rating</Label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setRating(starValue)}
                    aria-label={`Rate ${starValue} out of 5 stars`}
                    className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Star
                      className={cn(
                        "size-7 transition-colors",
                        starValue <= rating
                          ? "fill-gold text-gold"
                          : "text-muted-foreground/35"
                      )}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm font-medium text-muted-foreground">
                  {rating} / 5
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="review-comment">Your Review</Label>
              <Textarea
                id="review-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How was the food quality, presentation, and on-site service?"
                minLength={3}
                maxLength={1000}
                required
                disabled={submittingReview}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReviewOpen(false)}
                disabled={submittingReview}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submittingReview}>
                {submittingReview ? "Submitting..." : "Submit Review"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function CustomerBookingDetailsPage() {
  return (
    <Suspense fallback={<BookingDetailsSkeleton />}>
      <BookingDetailsContent />
    </Suspense>
  );
}
