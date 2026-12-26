"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Eye,
  Loader2,
  MapPin,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api-client";
import { BookingDetailsDialog } from "@/components/bookings/BookingDetailsDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";
import { cn } from "cn";

const PIPELINE_STAGES = [
  { key: "confirmed", label: "Confirmed" },
  { key: "preparation", label: "Preparation" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

const STAGE_LABELS = {
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
};

const PAYMENT_STATUS_LABELS = {
  paid: "Paid",
  refunded: "Refunded",
  pending: "Pending",
  failed: "Failed",
  unpaid: "Awaiting Payment",
};

const NEXT_STAGE_MAP = {
  confirmed: {
    nextStatus: "preparation",
    label: "Start Preparation",
    variant: "default",
  },
  preparation: {
    nextStatus: "in_progress",
    label: "Mark In Progress",
    variant: "default",
  },
  in_progress: {
    nextStatus: "completed",
    label: "Mark Completed",
    variant: "terracotta",
  },
};

function formatDate(value) {
  if (!value) return "TBD";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "TBD";
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ManagerEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const loadEvents = useCallback(async () => {
    try {
      const res = await apiGet("/api/bookings/manager?view=events", {
        auth: true,
      });
      setEvents(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      toast.error(err?.message || "Failed to load active events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitialEvents() {
      try {
        const res = await apiGet("/api/bookings/manager?view=events", {
          auth: true,
        });
        if (!active) return;
        setEvents(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load active events.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInitialEvents();

    return () => {
      active = false;
    };
  }, []);

  const handleAdvanceStage = async (bookingId, nextStatus) => {
    setUpdatingId(bookingId);
    try {
      const res = await apiPatch(
        `/api/bookings/${bookingId}/status`,
        { status: nextStatus },
        { auth: true }
      );
      toast.success(res?.message || "Event stage updated.");
      await loadEvents();
    } catch (err) {
      toast.error(err?.message || "Failed to update event stage.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className={UI.page.dashboard}>
      <div className="space-y-1">
        <h2 className={UI.section.dashboardTitle}>
          Active &amp; Completed Events
        </h2>
        <p className={UI.section.dashboardSubtitle}>
          Advance confirmed events sequentially from preparation through
          completion to unlock customer payment.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <Card className={UI.card.empty}>
          <div className="mx-auto max-w-md space-y-3">
            <CalendarCheck className="mx-auto size-10 text-sage/70" />
            <h3 className="font-heading text-xl font-medium text-foreground">
              No active or completed events
            </h3>
            <p className="text-sm text-muted-foreground">
              Accepted booking requests move here so you can manage each
              catering stage.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {events.map((ev) => {
            const transition = NEXT_STAGE_MAP[ev.status] || null;
            const isUpdating = updatingId === ev.id;
            const paymentKey = ev.paymentStatus || "unpaid";
            const paymentLabel =
              PAYMENT_STATUS_LABELS[paymentKey] || "Awaiting Payment";
            const isPaid = paymentKey === "paid";
            const isRefunded = paymentKey === "refunded";
            const isPaymentPending = paymentKey === "pending";
            const isPaymentFailed = paymentKey === "failed";
            const stageIdx = PIPELINE_STAGES.findIndex(
              (s) => s.key === ev.status
            );

            return (
              <Card key={ev.id} className={UI.card.default}>
                <CardContent className="space-y-4 pt-1">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className={UI.section.cardTitle}>
                          {ev.packageNameSnapshot || "Catering Package"}
                        </h3>
                        <Badge
                          variant="outline"
                          className={getStatusBadgeClass(ev.status)}
                        >
                          {STAGE_LABELS[ev.status] || ev.status}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={getStatusBadgeClass(paymentKey, "unpaid")}
                        >
                          {paymentLabel}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="font-semibold text-foreground">
                          {ev.customer?.name || "Customer"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="size-3.5 text-forest" />
                          {formatDate(ev.eventDate)}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Users className="size-3.5 text-sage" />
                          {ev.guestCount} guests
                        </span>
                        {ev.location ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5 text-terracotta" />
                            <span className="break-words">{ev.location}</span>
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-col items-start justify-between gap-3 border-t border-border/70 pt-3 lg:shrink-0 lg:items-end lg:border-t-0 lg:pt-0">
                      <p className="font-heading text-xl font-semibold tabular-nums text-forest">
                        ৳{Number(ev.totalAmount || 0).toLocaleString()}
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedEvent(ev)}
                        >
                          <Eye className="size-4" />
                          View Details
                        </Button>
                        {transition ? (
                          <Button
                            type="button"
                            variant={transition.variant}
                            size="sm"
                            disabled={isUpdating}
                            onClick={() =>
                              handleAdvanceStage(ev.id, transition.nextStatus)
                            }
                          >
                            {isUpdating ? (
                              <>
                                <Loader2 className="size-4 animate-spin" />
                                Updating...
                              </>
                            ) : (
                              <>
                                {transition.label}
                                <ArrowRight className="size-4" />
                              </>
                            )}
                          </Button>
                        ) : (
                          <Badge
                            variant="outline"
                            className={
                              isPaid ||
                              isRefunded ||
                              isPaymentPending ||
                              isPaymentFailed
                                ? getStatusBadgeClass(paymentKey, "unpaid")
                                : "border-gold/45 bg-gold-soft text-forest"
                            }
                          >
                            {isPaid
                              ? "Completed & Settled"
                              : isRefunded
                                ? "Completed · Refunded"
                                : isPaymentPending
                                  ? "Payment Verification Pending"
                                  : isPaymentFailed
                                    ? "Payment Failed · Awaiting Retry"
                                    : "Awaiting Customer Payment"}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t border-border/65 pt-3 sm:grid-cols-4">
                    {PIPELINE_STAGES.map((stage, idx) => {
                      const reached = stageIdx >= idx;
                      const current = stageIdx === idx;
                      const done =
                        stageIdx > idx ||
                        (stageIdx === idx && stage.key === "completed");
                      return (
                        <div
                          key={stage.key}
                          className={cn(
                            "flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors",
                            current
                              ? "border-gold bg-gold-soft/55 font-semibold text-forest"
                              : reached
                                ? "border-forest/25 bg-forest/6 font-medium text-forest"
                                : "border-border/70 bg-secondary/35 text-muted-foreground"
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                              done
                                ? "bg-forest text-gold"
                                : current
                                  ? "border border-gold bg-card text-forest"
                                  : "bg-secondary text-muted-foreground"
                            )}
                          >
                            {done ? (
                              <CheckCircle2 className="size-3" />
                            ) : (
                              idx + 1
                            )}
                          </span>
                          <span className="truncate">{stage.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <BookingDetailsDialog
        booking={selectedEvent}
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => {
          if (!open) setSelectedEvent(null);
        }}
      />
    </div>
  );
}
