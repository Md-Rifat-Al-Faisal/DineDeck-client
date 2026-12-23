"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarCheck,
  Eye,
  Loader2,
  MessageSquarePlus,
  RotateCcw,
  Search,
  XCircle,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";

const BOOKING_STATUS_OPTIONS = [
  { value: "all", label: "All Booking Statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "rejected", label: "Rejected" },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: "all", label: "All Payment Statuses" },
  { value: "unpaid", label: "Unpaid" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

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

function AdminBookingsContent() {
  const searchParams = useSearchParams();
  const initialManagerId = searchParams.get("managerId") || "all";

  const [bookings, setBookings] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [managerFilter, setManagerFilter] = useState(initialManagerId);
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [eventDate, setEventDate] = useState("");

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [moderateTarget, setModerateTarget] = useState(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const requestSeqRef = useRef(0);

  useEffect(() => {
    let active = true;
    apiGet("/api/users/managers", { auth: true })
      .then((res) => {
        if (active) {
          setManagers(Array.isArray(res?.data) ? res.data : []);
        }
      })
      .catch(() => {
        if (active) setManagers([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadBookings = useCallback(
    async (queryText, managerVal, statusVal, paymentVal, dateVal, signal) => {
      const reqId = ++requestSeqRef.current;
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (queryText.trim()) params.set("search", queryText.trim());
        if (managerVal && managerVal !== "all") {
          params.set("managerId", managerVal);
        }
        if (statusVal !== "all") params.set("status", statusVal);
        if (paymentVal !== "all") params.set("paymentStatus", paymentVal);
        if (dateVal) params.set("eventDate", dateVal);
        const qs = params.toString();
        const res = await apiGet(`/api/bookings/admin${qs ? `?${qs}` : ""}`, {
          auth: true,
          signal,
        });
        if (reqId !== requestSeqRef.current) return;
        setBookings(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        if (err?.name === "AbortError" || reqId !== requestSeqRef.current) {
          return;
        }
        toast.error(err?.message || "Failed to load bookings.");
      } finally {
        if (reqId === requestSeqRef.current) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadBookings(
        search,
        managerFilter,
        statusFilter,
        paymentFilter,
        eventDate,
        controller.signal
      );
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    search,
    managerFilter,
    statusFilter,
    paymentFilter,
    eventDate,
    loadBookings,
  ]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    managerFilter !== "all" ||
    statusFilter !== "all" ||
    paymentFilter !== "all" ||
    Boolean(eventDate);

  const handleResetFilters = () => {
    setSearch("");
    setManagerFilter("all");
    setStatusFilter("all");
    setPaymentFilter("all");
    setEventDate("");
  };

  const openModerateDialog = (booking) => {
    setModerateTarget(booking);
    setNote("");
  };

  const handleModerate = async (action) => {
    if (!moderateTarget) return;
    if (action === "note" && !note.trim()) {
      toast.error("Please enter an admin note.");
      return;
    }

    setSubmitting(true);
    try {
      await apiPatch(
        `/api/bookings/admin/${moderateTarget.id}/moderate`,
        {
          action,
          note: note.trim(),
        },
        { auth: true }
      );
      toast.success(
        action === "cancel"
          ? "Booking cancelled by admin."
          : "Admin note added to booking."
      );
      setModerateTarget(null);
      setNote("");
      await loadBookings(
        search,
        managerFilter,
        statusFilter,
        paymentFilter,
        eventDate
      );
    } catch (err) {
      toast.error(err?.message || "Failed to moderate booking.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedManagerLabel =
    managerFilter === "all"
      ? "All Catering Managers"
      : managers.find((m) => m.id === managerFilter)?.businessName ||
        managers.find((m) => m.id === managerFilter)?.name ||
        "Filtered Caterer";

  const selectedStatusLabel =
    BOOKING_STATUS_OPTIONS.find((opt) => opt.value === statusFilter)?.label ||
    "All Booking Statuses";

  const selectedPaymentLabel =
    PAYMENT_STATUS_OPTIONS.find((opt) => opt.value === paymentFilter)?.label ||
    "All Payment Statuses";

  return (
    <div className={UI.page.dashboard}>
      <div className={UI.section.dashboardHeader}>
        <div className="space-y-1">
          <h2 className={UI.section.dashboardTitle}>All Bookings Monitor</h2>
          <p className={UI.section.dashboardSubtitle}>
            Inspect platform-wide event bookings, filter by caterer, payment, or
            event date, and apply admin moderation.
          </p>
        </div>
        {hasActiveFilters ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetFilters}
            className="text-terracotta hover:border-terracotta/40 hover:text-terracotta-hover"
          >
            <RotateCcw className="size-3.5" />
            Clear Filters
          </Button>
        ) : null}
      </div>

      <Card className={UI.card.default}>
        <CardContent className="pt-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative">
              <Search className={UI.input.searchIcon} />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer name..."
                className={UI.input.withIcon}
              />
            </div>

            <Select value={managerFilter} onValueChange={setManagerFilter}>
              <SelectTrigger className="h-10 w-full bg-card">
                <SelectValue>{selectedManagerLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Catering Managers</SelectItem>
                {managers.map((mgr) => (
                  <SelectItem key={mgr.id} value={mgr.id}>
                    {mgr.businessName || mgr.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-full bg-card">
                <SelectValue>{selectedStatusLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {BOOKING_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="h-10 w-full bg-card">
                <SelectValue>{selectedPaymentLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              aria-label="Filter by event date"
              className="h-10 bg-card"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <Card className={UI.card.default}>
          <CardContent className="space-y-3 pt-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className="h-12 w-full rounded-lg" />
            ))}
          </CardContent>
        </Card>
      ) : bookings.length === 0 ? (
        <Card className={UI.card.empty}>
          <div className="mx-auto max-w-md space-y-2">
            <CalendarCheck className="mx-auto size-10 text-sage/70" />
            <h3 className="font-heading text-lg font-medium text-foreground">
              No bookings found
            </h3>
            <p className="text-sm text-muted-foreground">
              Try clearing or adjusting your active booking filters.
            </p>
          </div>
        </Card>
      ) : (
        <Card className={UI.table.card}>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Customer</TableHead>
                  <TableHead>Caterer</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead>Event Date</TableHead>
                  <TableHead className="text-right">Guests</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="pl-4">
                      <div className="font-medium text-foreground">
                        {booking.customer?.name || "Customer"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {booking.customer?.email || ""}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {booking.manager?.businessName ||
                        booking.manager?.name ||
                        "—"}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground">
                        {booking.packageNameSnapshot || "Package"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {booking.eventType}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(booking.eventDate)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {Number(booking.guestCount || 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-heading font-semibold tabular-nums text-forest">
                      ৳{Number(booking.totalAmount || 0).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge
                          variant="outline"
                          className={`capitalize ${getStatusBadgeClass(
                            booking.status
                          )}`}
                        >
                          {String(booking.status || "").replace("_", " ")}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`capitalize ${getStatusBadgeClass(
                            booking.paymentStatus || "unpaid",
                            "unpaid"
                          )}`}
                        >
                          {booking.paymentStatus}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          <Eye className="size-3.5" />
                          Details
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openModerateDialog(booking)}
                        >
                          <MessageSquarePlus className="size-3.5" />
                          Moderate
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <BookingDetailsDialog
        booking={selectedBooking}
        open={Boolean(selectedBooking)}
        onOpenChange={(open) => {
          if (!open) setSelectedBooking(null);
        }}
      />

      <Dialog
        open={Boolean(moderateTarget)}
        onOpenChange={(open) => {
          if (!open) setModerateTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg text-forest">
              Moderate Booking
            </DialogTitle>
            <DialogDescription>
              Add an audit timeline note or cancel an unpaid booking for{" "}
              <span className="font-medium text-foreground">
                {moderateTarget?.packageNameSnapshot}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1 rounded-xl border border-gold/30 bg-secondary/45 p-3 text-xs text-muted-foreground">
              <p>
                <span className="font-medium text-foreground">Customer:</span>{" "}
                {moderateTarget?.customer?.name || "—"} ·{" "}
                <span className="font-medium text-foreground">Caterer:</span>{" "}
                {moderateTarget?.manager?.businessName ||
                  moderateTarget?.manager?.name ||
                  "—"}
              </p>
              <p className="tabular-nums">
                <span className="font-medium text-foreground">Event:</span>{" "}
                {formatDate(moderateTarget?.eventDate)} ·{" "}
                {moderateTarget?.guestCount || 0} guests · ৳
                {Number(moderateTarget?.totalAmount || 0).toLocaleString()}
              </p>
              <p className="capitalize">
                <span className="font-medium text-foreground">Status:</span>{" "}
                {String(moderateTarget?.status || "").replace("_", " ")} ·{" "}
                <span className="font-medium text-foreground">Payment:</span>{" "}
                {moderateTarget?.paymentStatus}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-mod-note">Admin Note</Label>
              <Textarea
                id="admin-mod-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write a moderation note or cancellation reason..."
                disabled={submitting}
              />
            </div>
          </div>

          <DialogFooter className="flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModerateTarget(null)}
              disabled={submitting}
            >
              Close
            </Button>
            {moderateTarget?.paymentStatus !== "paid" &&
            moderateTarget?.paymentStatus !== "refunded" &&
            moderateTarget?.status !== "cancelled" ? (
              <Button
                type="button"
                variant="destructive"
                onClick={() => handleModerate("cancel")}
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <XCircle className="size-4" />
                )}
                Cancel Booking
              </Button>
            ) : null}
            <Button
              type="button"
              onClick={() => handleModerate("note")}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <MessageSquarePlus className="size-4" />
              )}
              Add Admin Note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminBookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <AdminBookingsContent />
    </Suspense>
  );
}
