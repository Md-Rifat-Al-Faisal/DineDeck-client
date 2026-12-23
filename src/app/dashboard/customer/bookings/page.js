"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Eye,
  MapPin,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_LABELS = {
  pending: "Pending",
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

function formatDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function CustomerBookingsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadBookings() {
      const query =
        statusFilter && statusFilter !== "all"
          ? `?status=${encodeURIComponent(statusFilter)}`
          : "";

      try {
        const res = await apiGet(`/api/bookings/mine${query}`, { auth: true });
        if (!active) return;
        setBookings(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load bookings.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadBookings();

    return () => {
      active = false;
    };
  }, [statusFilter]);

  const handleTabChange = (nextValue) => {
    const normalized = nextValue || "all";
    if (normalized === statusFilter) return;
    setLoading(true);
    setStatusFilter(normalized);
  };

  return (
    <div className={UI.page.dashboard}>
      <div className={UI.section.dashboardHeader}>
        <div className="space-y-1">
          <h2 className={UI.section.dashboardTitle}>My Bookings</h2>
          <p className={UI.section.dashboardSubtitle}>
            Track your catering requests, event preparation stages, and
            pay-after-completion status.
          </p>
        </div>
        <Link
          href="/packages"
          className={buttonVariants({ variant: "default", size: "default" })}
        >
          <UtensilsCrossed className="size-4" />
          New Booking
        </Link>
      </div>

      <Tabs value={statusFilter} onValueChange={handleTabChange}>
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 border border-border/80 bg-secondary/60 p-1 sm:w-fit">
          {STATUS_TABS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="flex-none rounded-md px-3 py-1.5 text-xs font-medium data-active:bg-forest data-active:text-forest-foreground sm:text-sm"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {loading ? (
        <Card className={UI.card.default}>
          <CardContent className="space-y-3 pt-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className="h-14 w-full rounded-lg" />
            ))}
          </CardContent>
        </Card>
      ) : bookings.length === 0 ? (
        <Card className={UI.card.empty}>
          <div className="mx-auto max-w-md space-y-3">
            <CalendarDays className="mx-auto size-10 text-sage/70" />
            <h3 className="font-heading text-xl font-medium text-foreground">
              No bookings found
            </h3>
            <p className="text-sm text-muted-foreground">
              {statusFilter === "all"
                ? "You have not submitted any catering booking requests yet."
                : `No bookings match the "${STATUS_LABELS[statusFilter] || statusFilter}" status filter.`}
            </p>
            <Link
              href="/packages"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              Browse Catering Packages
            </Link>
          </div>
        </Card>
      ) : (
        <>
          <Card className={`hidden md:block ${UI.table.card}`}>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Package</TableHead>
                    <TableHead>Event Date</TableHead>
                    <TableHead className="text-right">Guests</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="pr-4 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="pl-4">
                        <div className="space-y-0.5">
                          <p className="font-medium text-foreground">
                            {b.packageNameSnapshot || "Catering Package"}
                          </p>
                          <p className="max-w-xs truncate text-xs text-muted-foreground">
                            {b.eventType || "Event"}
                            {b.location ? ` · ${b.location}` : ""}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(b.eventDate)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {Number(b.guestCount || 0).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-heading font-semibold tabular-nums text-forest">
                        ৳{Number(b.totalAmount || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={getStatusBadgeClass(b.status)}
                        >
                          {STATUS_LABELS[b.status] || b.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={getStatusBadgeClass(
                            b.paymentStatus,
                            "unpaid"
                          )}
                        >
                          {PAYMENT_LABELS[b.paymentStatus] || b.paymentStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <Link
                          href={`/dashboard/customer/bookings/${b.id}`}
                          className={buttonVariants({
                            variant: "outline",
                            size: "sm",
                          })}
                        >
                          <Eye className="size-3.5" />
                          View Details
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="space-y-3 md:hidden">
            {bookings.map((b) => (
              <Card key={b.id} className={UI.card.default}>
                <CardContent className="space-y-3.5 pt-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {b.packageNameSnapshot || "Catering Package"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {b.eventType || "Event"}
                      </p>
                    </div>
                    <p className="shrink-0 font-heading text-base font-semibold tabular-nums text-forest">
                      ৳{Number(b.totalAmount || 0).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Badge
                      variant="outline"
                      className={getStatusBadgeClass(b.status)}
                    >
                      {STATUS_LABELS[b.status] || b.status}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={getStatusBadgeClass(
                        b.paymentStatus,
                        "unpaid"
                      )}
                    >
                      Payment:{" "}
                      {PAYMENT_LABELS[b.paymentStatus] || b.paymentStatus}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-lg bg-secondary/45 px-3 py-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5 text-forest" />
                      {formatDate(b.eventDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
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

                  <Link
                    href={`/dashboard/customer/bookings/${b.id}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className: "w-full",
                    })}
                  >
                    <Eye className="size-3.5" />
                    View Details
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
