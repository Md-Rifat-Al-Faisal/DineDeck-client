"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Receipt,
  RotateCcw,
  Search,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api-client";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

function getPaymentStatusClass(status) {
  switch (status) {
    case "paid":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "refunded":
      return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400";
    case "failed":
    case "cancelled":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    default:
      return "";
  }
}

export default function AdminTransactionsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [refundTarget, setRefundTarget] = useState(null);
  const [refunding, setRefunding] = useState(false);

  const loadTransactions = useCallback(async (statusVal, queryText) => {
    try {
      const params = new URLSearchParams();
      if (statusVal !== "all") params.set("status", statusVal);
      if (queryText.trim()) params.set("search", queryText.trim());
      const qs = params.toString();
      const res = await apiGet(`/api/payments/admin${qs ? `?${qs}` : ""}`, {
        auth: true,
      });
      setData(res?.data || null);
    } catch (err) {
      toast.error(err?.message || "Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTransactions(statusFilter, search);
    }, 250);
    return () => clearTimeout(timer);
  }, [statusFilter, search, loadTransactions]);

  const handleRefund = async () => {
    if (!refundTarget) return;
    setRefunding(true);
    try {
      await apiPatch(
        `/api/payments/admin/${refundTarget.id}/refund`,
        {},
        { auth: true }
      );
      toast.success("Transaction refunded successfully.");
      setRefundTarget(null);
      await loadTransactions(statusFilter, search);
    } catch (err) {
      toast.error(err?.message || "Failed to refund transaction.");
    } finally {
      setRefunding(false);
    }
  };

  const summary = data?.summary || {
    totalRevenueReceived: 0,
    pendingAmount: 0,
    successfulTransactions: 0,
    awaitingPaymentCount: 0,
  };

  const payments = Array.isArray(data?.payments) ? data.payments : [];
  const awaitingBookings = Array.isArray(data?.awaitingPaymentBookings)
    ? data.awaitingPaymentBookings
    : [];

  const kpiCards = [
    {
      label: "Total Revenue Received",
      value: `৳${Number(summary.totalRevenueReceived || 0).toLocaleString()}`,
      icon: Wallet,
    },
    {
      label: "Awaiting Payment",
      value: `৳${Number(summary.pendingAmount || 0).toLocaleString()}`,
      icon: Clock,
    },
    {
      label: "Successful Transactions",
      value: Number(summary.successfulTransactions || 0).toLocaleString(),
      icon: CheckCircle2,
    },
    {
      label: "Unpaid Completed Events",
      value: Number(summary.awaitingPaymentCount || 0).toLocaleString(),
      icon: Receipt,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Transactions & Refunds
        </h2>
        <p className="text-sm text-muted-foreground">
          Track SSLCommerz payments, monitor completed events awaiting payment,
          and issue refunds when needed.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="border-border/80">
              <CardContent className="flex items-start justify-between gap-3 pt-1">
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {kpi.label}
                  </p>
                  <p className="font-serif text-2xl font-semibold text-foreground">
                    {kpi.value}
                  </p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="transactions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="transactions">
            All Transactions ({payments.length})
          </TabsTrigger>
          <TabsTrigger value="awaiting">
            Completed Awaiting Payment ({awaitingBookings.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          <Card className="border-border/80">
            <CardContent className="space-y-4 pt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by transaction ID..."
                    className="pl-9"
                  />
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                    <SelectItem value="initiated">Initiated</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-12 w-full rounded-lg" />
                  ))}
                </div>
              ) : payments.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-12 text-center">
                  <CreditCard className="mb-3 size-8 text-muted-foreground/50" />
                  <p className="font-serif text-base font-medium text-foreground">
                    No transactions found
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    No payment records match your current filter criteria.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Caterer</TableHead>
                      <TableHead>Package</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="font-mono text-xs">
                          {payment.transactionId || "—"}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-foreground">
                            {payment.customer?.name || "Customer"}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {payment.customer?.email || ""}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {payment.manager?.businessName ||
                            payment.manager?.name ||
                            "—"}
                        </TableCell>
                        <TableCell>
                          {payment.packageNameSnapshot || "—"}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          ৳{Number(payment.amount || 0).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`capitalize ${getPaymentStatusClass(
                              payment.status
                            )}`}
                          >
                            {payment.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(payment.paidAt || payment.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          {payment.status === "paid" ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setRefundTarget(payment)}
                            >
                              <RotateCcw className="size-3.5" />
                              Refund
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="awaiting">
          <Card className="border-border/80">
            <CardContent className="pt-6">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-12 w-full rounded-lg" />
                  ))}
                </div>
              ) : awaitingBookings.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-12 text-center">
                  <CheckCircle2 className="mb-3 size-8 text-muted-foreground/50" />
                  <p className="font-serif text-base font-medium text-foreground">
                    All completed events are settled
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    There are currently no completed bookings awaiting payment.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Caterer</TableHead>
                      <TableHead>Package</TableHead>
                      <TableHead>Completed Date</TableHead>
                      <TableHead className="text-right">Amount Due</TableHead>
                      <TableHead>Payment</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {awaitingBookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell>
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
                          {booking.packageNameSnapshot || "Package"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(booking.completedAt || booking.eventDate)}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          ৳{Number(booking.totalAmount || 0).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="capitalize">
                            {booking.paymentStatus || "unpaid"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog
        open={Boolean(refundTarget)}
        onOpenChange={(open) => {
          if (!open) setRefundTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Confirm Refund</DialogTitle>
            <DialogDescription>
              Issue a refund for transaction{" "}
              <span className="font-mono font-medium text-foreground">
                {refundTarget?.transactionId}
              </span>{" "}
              (৳{Number(refundTarget?.amount || 0).toLocaleString()})? This
              updates the payment and booking payment status to refunded.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRefundTarget(null)}
              disabled={refunding}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleRefund}
              disabled={refunding}
            >
              {refunding ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Refunding...
                </>
              ) : (
                "Confirm Refund"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
