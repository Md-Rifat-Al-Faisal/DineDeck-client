"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  Loader2,
  MapPin,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { getStatusBadgeClass } from "@/lib/ui-theme";

const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparation: "In Preparation",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  rejected: "Rejected",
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

export function BookingDetailsDialog({ booking, open, onOpenChange }) {
  const targetId = open && booking?.id ? String(booking.id) : "";
  const [fetched, setFetched] = useState({ key: "", data: null });

  useEffect(() => {
    if (!targetId) {
      return;
    }

    let active = true;

    apiGet(`/api/bookings/${targetId}`, { auth: true })
      .then((res) => {
        if (active) {
          setFetched({ key: targetId, data: res?.data || null });
        }
      })
      .catch(() => {
        if (active) {
          setFetched({ key: targetId, data: null });
        }
      });

    return () => {
      active = false;
    };
  }, [targetId]);

  const loading = Boolean(targetId) && fetched.key !== targetId;
  const freshBooking =
    targetId && fetched.key === targetId ? fetched.data : null;
  const record = freshBooking || booking;
  const menuItems = Array.isArray(record?.menuItemsSnapshot)
    ? record.menuItemsSnapshot
    : [];
  const statusHistory = Array.isArray(record?.statusHistory)
    ? record.statusHistory
    : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-2xl">
        <DialogHeader className="pr-6">
          <DialogTitle className="font-heading text-xl text-forest">
            {record?.packageNameSnapshot || "Booking Details"}
          </DialogTitle>
          <DialogDescription>
            Immutable fixed-price booking snapshot, included course menu, and
            status audit trail
          </DialogDescription>
        </DialogHeader>

        {record ? (
          <div className="min-w-0 space-y-4 text-sm">
            {loading ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin text-forest" />
                <span>Loading complete booking &amp; payment snapshot...</span>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/30 bg-secondary/45 p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                {record.categoryNameSnapshot ? (
                  <Badge variant="secondary" className="text-forest">
                    {record.categoryNameSnapshot}
                  </Badge>
                ) : null}
                <Badge
                  variant="outline"
                  className={getStatusBadgeClass(record.status)}
                >
                  {STATUS_LABELS[record.status] || record.status}
                </Badge>
                <Badge
                  variant="outline"
                  className={`capitalize ${getStatusBadgeClass(
                    record.paymentStatus || "unpaid",
                    "unpaid"
                  )}`}
                >
                  Payment: {record.paymentStatus || "unpaid"}
                </Badge>
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                #{String(record.id || "").slice(-8).toUpperCase()}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-border/80 bg-card p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Event Type
                </p>
                <p className="mt-1 font-medium text-foreground">
                  {record.eventType || "—"}
                </p>
              </div>
              <div className="rounded-xl border border-border/80 bg-card p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Event Date
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 font-medium text-foreground">
                  <CalendarDays className="size-3.5 shrink-0 text-forest" />
                  {formatDate(record.eventDate)}
                </p>
              </div>
              <div className="rounded-xl border border-border/80 bg-card p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Guests &amp; Rate
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 font-medium tabular-nums text-foreground">
                  <Users className="size-3.5 shrink-0 text-forest" />
                  {record.guestCount} × ৳
                  {Number(record.pricePerPersonSnapshot || 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-gold/35 bg-gold-soft/35 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Fixed Total
                </p>
                <p className="mt-1 font-heading text-base font-bold tabular-nums text-forest">
                  ৳{Number(record.totalAmount || 0).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border/80 bg-card p-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Event Location
              </p>
              <p className="mt-1 flex items-start gap-1.5 font-medium text-foreground">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-terracotta" />
                <span className="break-words">{record.location || "—"}</span>
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0 rounded-xl border border-border/80 bg-card p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Customer
                </p>
                <p className="mt-0.5 truncate font-medium text-foreground">
                  {record.customer?.name || "Customer"}
                </p>
                {record.customer?.email ? (
                  <p className="truncate text-xs text-muted-foreground">
                    {record.customer.email}
                  </p>
                ) : null}
                {record.customer?.phone ? (
                  <p className="text-xs text-muted-foreground">
                    {record.customer.phone}
                  </p>
                ) : null}
              </div>

              <div className="min-w-0 rounded-xl border border-border/80 bg-card p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Catering Partner
                </p>
                <p className="mt-0.5 truncate font-medium text-foreground">
                  {record.manager?.businessName ||
                    record.manager?.name ||
                    "Assigned Caterer"}
                </p>
                {record.manager?.email ? (
                  <p className="truncate text-xs text-muted-foreground">
                    {record.manager.email}
                  </p>
                ) : null}
                {record.manager?.phone ? (
                  <p className="text-xs text-muted-foreground">
                    {record.manager.phone}
                  </p>
                ) : null}
              </div>
            </div>

            {record.specialInstructions ? (
              <div className="rounded-xl border border-border/80 bg-secondary/40 p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Special Instructions
                </p>
                <p className="mt-1 break-words text-xs leading-relaxed text-foreground">
                  {record.specialInstructions}
                </p>
              </div>
            ) : null}

            {record.payment ? (
              <div className="space-y-1.5 rounded-xl border border-gold/30 bg-secondary/35 p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                  Payment Record
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="break-all font-mono text-foreground">
                    {record.payment.transactionId || "—"}
                  </span>
                  <span className="font-medium tabular-nums capitalize text-foreground">
                    {record.payment.status} · ৳
                    {Number(record.payment.amount || 0).toLocaleString()}
                  </span>
                </div>
                {record.payment.paidAt ? (
                  <p className="text-xs text-muted-foreground">
                    Verified Paid At: {formatDate(record.payment.paidAt, true)}
                  </p>
                ) : null}
              </div>
            ) : null}

            <Separator />

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-heading text-base font-semibold text-foreground">
                  Included Menu Snapshot ({menuItems.length})
                </h4>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <UtensilsCrossed className="size-3.5 text-gold" />
                  Locked at booking
                </span>
              </div>
              {menuItems.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No menu items recorded in this snapshot.
                </p>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {menuItems.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="rounded-xl border border-border/80 bg-secondary/25 p-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          {item.name}
                        </span>
                        {item.foodCategory ? (
                          <Badge
                            variant="secondary"
                            className="shrink-0 text-[10px]"
                          >
                            {item.foodCategory}
                          </Badge>
                        ) : null}
                      </div>
                      {item.description ? (
                        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {statusHistory.length > 0 ? (
              <>
                <Separator />
                <div className="space-y-2.5">
                  <h4 className="font-heading text-base font-semibold text-foreground">
                    Status Timeline
                  </h4>
                  <ol className="space-y-2.5">
                    {statusHistory.map((entry, idx) => (
                      <li
                        key={`${entry.status}-${idx}`}
                        className="rounded-xl border border-border/80 bg-card px-3 py-2.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge
                            variant="outline"
                            className={getStatusBadgeClass(
                              entry.status,
                              "pending"
                            )}
                          >
                            {STATUS_LABELS[entry.status] || entry.status}
                          </Badge>
                          <span className="inline-flex items-center gap-1 text-muted-foreground">
                            <Clock className="size-3 text-gold" />
                            {formatDate(entry.timestamp, true)}
                          </span>
                        </div>
                        {entry.note ? (
                          <p className="mt-1.5 break-words text-muted-foreground">
                            {entry.note}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
