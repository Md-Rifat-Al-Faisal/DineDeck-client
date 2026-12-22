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

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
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

function getStatusBadgeClass(status) {
  switch (status) {
    case "completed":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "confirmed":
    case "preparation":
    case "in_progress":
      return "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300";
    case "cancelled":
    case "rejected":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    default:
      return "border-border bg-secondary text-secondary-foreground";
  }
}

function getPaymentBadgeClass(paymentStatus) {
  switch (paymentStatus) {
    case "paid":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "failed":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            My Bookings
          </h2>
          <p className="text-sm text-muted-foreground">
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
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 p-1 sm:w-fit">
          {STATUS_TABS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="flex-none px-3 py-1.5 text-xs sm:text-sm"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {loading ? (
        <Card className="border-border/80">
          <CardContent className="space-y-3 pt-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className="h-14 w-full rounded-lg" />
            ))}
          </CardContent>
        </Card>
      ) : bookings.length === 0 ? (
        <Card className="border-border/80 bg-secondary/30 p-10 text-center">
          <div className="mx-auto max-w-md space-y-3">
            <CalendarDays className="mx-auto size-10 text-muted-foreground/50" />
            <h3 className="font-serif text-xl font-medium text-foreground">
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
          <Card className="hidden border-border/80 md:block">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Package</TableHead>
                    <TableHead>Event Date</TableHead>
                    <TableHead>Guests</TableHead>
                    <TableHead>Total</TableHead>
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
                          <p className="text-xs text-muted-foreground">
                            {b.eventType || "Event"}
                            {b.location ? ` • ${b.location}` : ""}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(b.eventDate)}</TableCell>
                      <TableCell>{b.guestCount}</TableCell>
                      <TableCell className="font-medium text-foreground">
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
                          className={getPaymentBadgeClass(b.paymentStatus)}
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
              <Card key={b.id} className="border-border/80">
                <CardContent className="space-y-3 pt-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-foreground">
                        {b.packageNameSnapshot || "Catering Package"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {b.eventType || "Event"}
                      </p>
                    </div>
                    <p className="font-serif text-base font-semibold text-foreground">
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
                      className={getPaymentBadgeClass(b.paymentStatus)}
                    >
                      Payment:{" "}
                      {PAYMENT_LABELS[b.paymentStatus] || b.paymentStatus}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5 text-primary" />
                      {formatDate(b.eventDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="size-3.5 text-primary" />
                      {b.guestCount} guests
                    </span>
                    {b.location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5 text-primary" />
                        {b.location}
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
