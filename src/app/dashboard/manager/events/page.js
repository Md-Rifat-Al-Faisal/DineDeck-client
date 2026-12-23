"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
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

const STAGE_LABELS = {
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
};

const NEXT_STAGE_MAP = {
  confirmed: {
    nextStatus: "preparation",
    label: "Start Preparation",
  },
  preparation: {
    nextStatus: "in_progress",
    label: "Mark In Progress",
  },
  in_progress: {
    nextStatus: "completed",
    label: "Mark Completed",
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

function getStageBadgeClass(status) {
  if (status === "completed") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
  }
  return "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300";
}

function getPaymentBadgeClass(paymentStatus) {
  if (paymentStatus === "paid") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
  }
  return "border-border bg-secondary text-secondary-foreground";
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
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Active &amp; Completed Events
        </h2>
        <p className="text-sm text-muted-foreground">
          Advance confirmed events sequentially from preparation through
          completion to unlock customer payment.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-36 w-full rounded-xl" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <Card className="border-border/80 bg-secondary/30 p-10 text-center">
          <div className="mx-auto max-w-md space-y-3">
            <CalendarCheck className="mx-auto size-10 text-muted-foreground/50" />
            <h3 className="font-serif text-xl font-medium text-foreground">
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
            const isPaid = ev.paymentStatus === "paid";

            return (
              <Card key={ev.id} className="border-border/80">
                <CardContent className="flex flex-col justify-between gap-4 pt-1 lg:flex-row lg:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg font-semibold text-foreground">
                        {ev.packageNameSnapshot || "Catering Package"}
                      </h3>
                      <Badge
                        variant="outline"
                        className={getStageBadgeClass(ev.status)}
                      >
                        {STAGE_LABELS[ev.status] || ev.status}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={getPaymentBadgeClass(ev.paymentStatus)}
                      >
                        {isPaid ? "Paid" : "Unpaid"}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {ev.customer?.name || "Customer"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-3.5 text-primary" />
                        {formatDate(ev.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-3.5 text-primary" />
                        {ev.guestCount} guests
                      </span>
                      {ev.location ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5 text-primary" />
                          {ev.location}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-col items-start justify-between gap-3 border-t border-border/70 pt-3 lg:items-end lg:border-t-0 lg:pt-0">
                    <p className="font-serif text-xl font-semibold text-foreground">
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
                        <span className="text-xs font-medium text-muted-foreground">
                          {isPaid
                            ? "Event completed & settled"
                            : "Awaiting customer payment"}
                        </span>
                      )}
                    </div>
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
