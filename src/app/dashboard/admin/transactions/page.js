"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  Receipt,
  RotateCcw,
  Search,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet } from "@/lib/api-client";
import { TransactionDetailsDialog } from "@/components/payments/TransactionDetailsDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";
import { cn } from "cn";

const TRANSACTION_STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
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

export default function AdminTransactionsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const requestSeqRef = useRef(0);

  const loadTransactions = useCallback(async (statusVal, queryText, signal) => {
    const reqId = ++requestSeqRef.current;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusVal !== "all") params.set("status", statusVal);
      if (queryText.trim()) params.set("search", queryText.trim());
      const qs = params.toString();
      const res = await apiGet(`/api/payments/admin${qs ? `?${qs}` : ""}`, {
        auth: true,
        signal,
      });
      if (reqId !== requestSeqRef.current) return;
      setData(res?.data || null);
    } catch (err) {
      if (err?.name === "AbortError" || reqId !== requestSeqRef.current) return;
      toast.error(err?.message || "Failed to load transactions.");
    } finally {
      if (reqId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadTransactions(statusFilter, search, controller.signal);
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [statusFilter, search, loadTransactions]);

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
      accent: "border-gold/45 bg-forest text-gold",
    },
    {
      label: "Awaiting Payment",
      value: `৳${Number(summary.pendingAmount || 0).toLocaleString()}`,
      icon: Clock,
      accent: "border-terracotta/30 bg-terracotta/10 text-terracotta",
    },
    {
      label: "Successful Transactions",
      value: Number(summary.successfulTransactions || 0).toLocaleString(),
      icon: CheckCircle2,
      accent: "border-gold/30 bg-forest/8 text-forest",
    },
    {
      label: "Unpaid Completed Events",
      value: Number(summary.awaitingPaymentCount || 0).toLocaleString(),
      icon: Receipt,
      accent: "border-gold/40 bg-gold-soft text-forest",
    },
  ];

  const selectedStatusLabel =
    TRANSACTION_STATUS_OPTIONS.find((opt) => opt.value === statusFilter)
      ?.label || "All Statuses";

  const hasFilters = Boolean(search.trim()) || statusFilter !== "all";

  return (
    <div className={UI.page.dashboard}>
      <div className="space-y-1">
        <h2 className={UI.section.dashboardTitle}>Payment Transactions</h2>
        <p className={UI.section.dashboardSubtitle}>
          Monitor verified SSLCommerz settlements, inspect individual receipts,
          and track completed events awaiting customer payment.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className={UI.card.kpi}>
              <CardContent className={UI.card.kpiBody}>
                <div className="min-w-0 space-y-1">
                  <p className={UI.card.kpiLabel}>{kpi.label}</p>
                  <p className={UI.card.kpiValue}>{kpi.value}</p>
                </div>
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl border",
                    kpi.accent
                  )}
                >
                  <Icon className="size-5" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="transactions" className="space-y-4">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 border border-border/80 bg-secondary/60 p-1 sm:w-fit">
          <TabsTrigger
            value="transactions"
            className="flex-none rounded-md px-3.5 py-1.5 text-xs font-medium data-active:bg-forest data-active:text-forest-foreground sm:text-sm"
          >
            All Transactions ({payments.length})
          </TabsTrigger>
          <TabsTrigger
            value="awaiting"
            className="flex-none rounded-md px-3.5 py-1.5 text-xs font-medium data-active:bg-forest data-active:text-forest-foreground sm:text-sm"
          >
            Completed Awaiting Payment ({awaitingBookings.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-4">
          <Card className={UI.card.default}>
            <CardContent className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search className={UI.input.searchIcon} />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by transaction ID..."
                  className={UI.input.withIcon}
                />
              </div>

              <div className="flex items-center gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-10 w-full bg-card sm:w-44">
                    <SelectValue>{selectedStatusLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {TRANSACTION_STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {hasFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-10 shrink-0 text-terracotta hover:border-terracotta/40 hover:text-terracotta-hover"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("all");
                    }}
                  >
                    <RotateCcw className="size-3.5" />
                    Reset
                  </Button>
                ) : null}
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
          ) : payments.length === 0 ? (
            <Card className={UI.card.empty}>
              <div className="mx-auto max-w-md space-y-2">
                <CreditCard className="mx-auto size-10 text-sage/70" />
                <h3 className="font-heading text-lg font-medium text-foreground">
                  No transactions found
                </h3>
                <p className="text-sm text-muted-foreground">
                  No payment records match your current filter criteria.
                </p>
              </div>
            </Card>
          ) : (
            <Card className={UI.table.card}>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-4">Transaction ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Caterer</TableHead>
                      <TableHead>Package</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="pr-4 text-right">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="pl-4 font-mono text-xs font-medium text-foreground">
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
                        <TableCell className="font-medium text-foreground">
                          {payment.packageNameSnapshot || "—"}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {payment.cardType ||
                            payment.paymentMethod ||
                            "SSLCommerz"}
                        </TableCell>
                        <TableCell className="text-right font-heading font-semibold tabular-nums text-forest">
                          ৳{Number(payment.amount || 0).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`capitalize ${getStatusBadgeClass(
                              payment.status,
                              "pending"
                            )}`}
                          >
                            {payment.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(payment.paidAt || payment.createdAt)}
                        </TableCell>
                        <TableCell className="pr-4 text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedTransaction(payment)}
                          >
                            <Eye className="size-3.5" />
                            Receipt
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="awaiting">
          {loading ? (
            <Card className={UI.card.default}>
              <CardContent className="space-y-3 pt-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-12 w-full rounded-lg" />
                ))}
              </CardContent>
            </Card>
          ) : awaitingBookings.length === 0 ? (
            <Card className={UI.card.empty}>
              <div className="mx-auto max-w-md space-y-2">
                <CheckCircle2 className="mx-auto size-10 text-sage/70" />
                <h3 className="font-heading text-lg font-medium text-foreground">
                  All completed events are settled
                </h3>
                <p className="text-sm text-muted-foreground">
                  There are currently no completed bookings awaiting payment.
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
                      <TableHead>Completed Date</TableHead>
                      <TableHead className="text-right">Amount Due</TableHead>
                      <TableHead className="pr-4">Payment</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {awaitingBookings.map((booking) => (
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
                        <TableCell className="font-medium text-foreground">
                          {booking.packageNameSnapshot || "Package"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(booking.completedAt || booking.eventDate)}
                        </TableCell>
                        <TableCell className="text-right font-heading font-semibold tabular-nums text-terracotta">
                          ৳{Number(booking.totalAmount || 0).toLocaleString()}
                        </TableCell>
                        <TableCell className="pr-4">
                          <Badge
                            variant="outline"
                            className={`capitalize ${getStatusBadgeClass(
                              booking.paymentStatus || "unpaid",
                              "unpaid"
                            )}`}
                          >
                            {booking.paymentStatus || "unpaid"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <TransactionDetailsDialog
        payment={selectedTransaction}
        open={Boolean(selectedTransaction)}
        onOpenChange={(open) => {
          if (!open) setSelectedTransaction(null);
        }}
      />
    </div>
  );
}
