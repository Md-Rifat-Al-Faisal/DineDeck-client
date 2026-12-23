"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Check,
  ClipboardList,
  Eye,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api-client";
import { BookingDetailsDialog } from "@/components/bookings/BookingDetailsDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";

const STATUS_LABELS = {
  pending: "Pending",
  rejected: "Rejected",
  cancelled: "Cancelled",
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

export default function ManagerRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [actionDialog, setActionDialog] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadRequests = useCallback(async () => {
    try {
      const res = await apiGet("/api/bookings/manager?view=requests", {
        auth: true,
      });
      setRequests(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      toast.error(err?.message || "Failed to load booking requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitialRequests() {
      try {
        const res = await apiGet("/api/bookings/manager?view=requests", {
          auth: true,
        });
        if (!active) return;
        setRequests(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load booking requests.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInitialRequests();

    return () => {
      active = false;
    };
  }, []);

  const openRespondDialog = (booking, action) => {
    setNote("");
    setActionDialog({ booking, action });
  };

  const handleRespond = async (e) => {
    e.preventDefault();
    if (!actionDialog) return;

    const { booking, action } = actionDialog;
    setSubmitting(true);
    try {
      const res = await apiPatch(
        `/api/bookings/${booking.id}/respond`,
        {
          action,
          note: note.trim(),
        },
        { auth: true }
      );
      toast.success(
        res?.message ||
          (action === "accept"
            ? "Booking request accepted."
            : "Booking request rejected.")
      );
      setActionDialog(null);
      await loadRequests();
    } catch (err) {
      toast.error(err?.message || "Failed to respond to booking request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={UI.page.dashboard}>
      <div className="space-y-1">
        <h2 className={UI.section.dashboardTitle}>Booking Requests</h2>
        <p className={UI.section.dashboardSubtitle}>
          Review incoming customer requests and accept or decline events based
          on your kitchen capacity.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <Card className={UI.card.empty}>
          <div className="mx-auto max-w-md space-y-3">
            <ClipboardList className="mx-auto size-10 text-sage/70" />
            <h3 className="font-heading text-xl font-medium text-foreground">
              No booking requests yet
            </h3>
            <p className="text-sm text-muted-foreground">
              New customer requests for your catering packages will appear here
              for review.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {requests.map((b) => (
            <Card key={b.id} className={UI.card.default}>
              <CardContent className="flex flex-col justify-between gap-4 pt-1 lg:flex-row lg:items-center">
                <div className="min-w-0 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={UI.section.cardTitle}>
                      {b.packageNameSnapshot || "Catering Package"}
                    </h3>
                    <Badge
                      variant="outline"
                      className={getStatusBadgeClass(b.status, "pending")}
                    >
                      {STATUS_LABELS[b.status] || b.status}
                    </Badge>
                    {b.eventType ? (
                      <Badge variant="secondary" className="text-forest">
                        {b.eventType}
                      </Badge>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {b.customer?.name || "Customer"}
                    </span>
                    {b.customer?.email ? (
                      <span className="inline-flex items-center gap-1">
                        <Mail className="size-3.5 text-forest" />
                        {b.customer.email}
                      </span>
                    ) : null}
                    {b.customer?.phone ? (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3.5 text-forest" />
                        {b.customer.phone}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg bg-secondary/45 px-3 py-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5 text-forest" />
                      {formatDate(b.eventDate)}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users className="size-3.5 text-sage" />
                      {b.guestCount} guests
                    </span>
                    {b.location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5 text-terracotta" />
                        <span className="break-words">{b.location}</span>
                      </span>
                    ) : null}
                  </div>

                  {b.specialInstructions ? (
                    <p className="rounded-xl border border-gold/30 bg-gold-soft/35 px-3 py-2 text-xs text-muted-foreground">
                      <span className="font-semibold text-forest">Note:</span>{" "}
                      {b.specialInstructions}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col items-start justify-between gap-3 border-t border-border/70 pt-3 lg:shrink-0 lg:items-end lg:border-t-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="text-xs tabular-nums text-muted-foreground">
                      Fixed Total (৳
                      {Number(b.pricePerPersonSnapshot || 0).toLocaleString()}
                      /person)
                    </p>
                    <p className="font-heading text-xl font-semibold tabular-nums text-forest">
                      ৳{Number(b.totalAmount || 0).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedBooking(b)}
                    >
                      <Eye className="size-4" />
                      View Details &amp; Menu
                    </Button>
                    {b.status === "pending" ? (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => openRespondDialog(b, "accept")}
                        >
                          <Check className="size-4" />
                          Accept
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="border-destructive/35 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => openRespondDialog(b, "reject")}
                        >
                          <X className="size-4" />
                          Reject
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(actionDialog)}
        onOpenChange={(open) => {
          if (!open) setActionDialog(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg text-forest">
              {actionDialog?.action === "accept"
                ? "Accept Booking Request"
                : "Reject Booking Request"}
            </DialogTitle>
            <DialogDescription>
              {actionDialog?.action === "accept"
                ? `Confirm ${actionDialog?.booking?.packageNameSnapshot || "this booking"} for ${actionDialog?.booking?.customer?.name || "the customer"}.`
                : `Decline ${actionDialog?.booking?.packageNameSnapshot || "this booking"} from ${actionDialog?.booking?.customer?.name || "the customer"}.`}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRespond} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="respond-note">Note (Optional)</Label>
              <Textarea
                id="respond-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  actionDialog?.action === "accept"
                    ? "e.g. Confirmed! Our team will reach out 48 hours prior."
                    : "e.g. Unavailable on this date due to full booking schedule."
                }
                disabled={submitting}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setActionDialog(null)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant={
                  actionDialog?.action === "reject" ? "destructive" : "default"
                }
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Processing...
                  </>
                ) : actionDialog?.action === "accept" ? (
                  "Confirm Accept"
                ) : (
                  "Confirm Reject"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <BookingDetailsDialog
        booking={selectedBooking}
        open={Boolean(selectedBooking)}
        onOpenChange={(open) => {
          if (!open) setSelectedBooking(null);
        }}
      />
    </div>
  );
}
