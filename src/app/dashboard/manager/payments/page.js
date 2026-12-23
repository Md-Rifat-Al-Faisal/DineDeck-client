"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  Receipt,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet } from "@/lib/api-client";
import { TransactionDetailsDialog } from "@/components/payments/TransactionDetailsDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";
import { cn } from "cn";

const PAYMENT_STATUS_LABELS = {
  paid: "Paid",
  pending: "Pending",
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

export default function ManagerPaymentsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadPayments() {
      try {
        const res = await apiGet("/api/payments/manager", { auth: true });
        if (!active) return;
        setData(res?.data || null);
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load manager payments.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadPayments();

    return () => {
      active = false;
    };
  }, []);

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
      label: "Pending Amount",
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
      label: "Awaiting Payment",
      value: Number(summary.awaitingPaymentCount || 0).toLocaleString(),
      icon: Receipt,
      accent: "border-gold/40 bg-gold-soft text-forest",
    },
  ];

  return (
    <div className={UI.page.dashboard}>
      <div className="space-y-1">
        <h2 className={UI.section.dashboardTitle}>Revenue &amp; Payments</h2>
        <p className={UI.section.dashboardSubtitle}>
          Track settled SSLCommerz transactions and completed events awaiting
          customer payment.
        </p>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 w-full rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      ) : (
        <>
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

          <Tabs defaultValue="received" className="space-y-4">
            <TabsList className="h-auto w-full flex-wrap justify-start gap-1 border border-border/80 bg-secondary/60 p-1 sm:w-fit">
              <TabsTrigger
                value="received"
                className="flex-none rounded-md px-3.5 py-1.5 text-xs font-medium data-active:bg-forest data-active:text-forest-foreground sm:text-sm"
              >
                Received ({payments.length})
              </TabsTrigger>
              <TabsTrigger
                value="awaiting"
                className="flex-none rounded-md px-3.5 py-1.5 text-xs font-medium data-active:bg-forest data-active:text-forest-foreground sm:text-sm"
              >
                Awaiting Payment ({awaitingBookings.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="received">
              {payments.length === 0 ? (
                <Card className={UI.card.empty}>
                  <div className="mx-auto max-w-md space-y-2">
                    <CreditCard className="mx-auto size-10 text-sage/70" />
                    <h3 className="font-heading text-lg font-medium text-foreground">
                      No received payments yet
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Transactions appear here as soon as customers pay for
                      completed events.
                    </p>
                  </div>
                </Card>
              ) : (
                <>
                  <Card className={`hidden md:block ${UI.table.card}`}>
                    <CardContent className="p-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="pl-4">
                              Transaction ID
                            </TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Package</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Method</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="pr-4 text-right">
                              Details
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {payments.map((p) => (
                            <TableRow key={p.id}>
                              <TableCell className="pl-4 font-mono text-xs font-medium text-foreground">
                                {p.transactionId || "—"}
                              </TableCell>
                              <TableCell className="text-foreground">
                                {p.customer?.name || "Customer"}
                              </TableCell>
                              <TableCell className="font-medium text-foreground">
                                {p.booking?.packageNameSnapshot ||
                                  "Catering Package"}
                              </TableCell>
                              <TableCell className="text-right font-heading font-semibold tabular-nums text-forest">
                                ৳{Number(p.amount || 0).toLocaleString()}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={getStatusBadgeClass(
                                    p.status,
                                    "pending"
                                  )}
                                >
                                  {PAYMENT_STATUS_LABELS[p.status] || p.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {p.cardType || p.paymentMethod || "SSLCommerz"}
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {formatDate(p.paidAt || p.createdAt)}
                              </TableCell>
                              <TableCell className="pr-4 text-right">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedTransaction(p)}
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

                  <div className="space-y-3 md:hidden">
                    {payments.map((p) => (
                      <Card key={p.id} className={UI.card.default}>
                        <CardContent className="space-y-3 pt-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate font-medium text-foreground">
                                {p.booking?.packageNameSnapshot ||
                                  "Catering Package"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {p.customer?.name || "Customer"}
                              </p>
                            </div>
                            <p className="shrink-0 font-heading text-base font-semibold tabular-nums text-forest">
                              ৳{Number(p.amount || 0).toLocaleString()}
                            </p>
                          </div>

                          <p className="break-all font-mono text-xs text-muted-foreground">
                            {p.transactionId || "—"}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-1.5">
                              <Badge
                                variant="outline"
                                className={getStatusBadgeClass(
                                  p.status,
                                  "pending"
                                )}
                              >
                                {PAYMENT_STATUS_LABELS[p.status] || p.status}
                              </Badge>
                              <Badge variant="secondary">
                                {p.cardType || p.paymentMethod || "SSLCommerz"}
                              </Badge>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(p.paidAt || p.createdAt)}
                            </span>
                          </div>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() => setSelectedTransaction(p)}
                          >
                            <Eye className="size-3.5" />
                            Inspect Receipt
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="awaiting">
              {awaitingBookings.length === 0 ? (
                <Card className={UI.card.empty}>
                  <div className="mx-auto max-w-md space-y-2">
                    <CheckCircle2 className="mx-auto size-10 text-sage/70" />
                    <h3 className="font-heading text-lg font-medium text-foreground">
                      No unpaid completed events
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      All completed catering events have been settled by your
                      customers.
                    </p>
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
                            <TableHead>Customer</TableHead>
                            <TableHead>Event Date</TableHead>
                            <TableHead className="text-right">Guests</TableHead>
                            <TableHead className="text-right">
                              Amount Due
                            </TableHead>
                            <TableHead className="pr-4 text-right">
                              Status
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {awaitingBookings.map((b) => (
                            <TableRow key={b.id}>
                              <TableCell className="pl-4 font-medium text-foreground">
                                {b.packageNameSnapshot || "Catering Package"}
                              </TableCell>
                              <TableCell className="text-foreground">
                                {b.customer?.name || "Customer"}
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {formatDate(b.eventDate)}
                              </TableCell>
                              <TableCell className="text-right tabular-nums text-muted-foreground">
                                {b.guestCount}
                              </TableCell>
                              <TableCell className="text-right font-heading font-semibold tabular-nums text-terracotta">
                                ৳{Number(b.totalAmount || 0).toLocaleString()}
                              </TableCell>
                              <TableCell className="pr-4 text-right">
                                <Badge
                                  variant="outline"
                                  className="border-gold/45 bg-gold-soft text-forest"
                                >
                                  Awaiting Payment
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  <div className="space-y-3 md:hidden">
                    {awaitingBookings.map((b) => (
                      <Card key={b.id} className={UI.card.default}>
                        <CardContent className="space-y-3 pt-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate font-medium text-foreground">
                                {b.packageNameSnapshot || "Catering Package"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {b.customer?.name || "Customer"}
                              </p>
                            </div>
                            <p className="shrink-0 font-heading text-base font-semibold tabular-nums text-terracotta">
                              ৳{Number(b.totalAmount || 0).toLocaleString()}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="size-3.5 text-forest" />
                              {formatDate(b.eventDate)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Users className="size-3.5 text-sage" />
                              {b.guestCount} guests
                            </span>
                            <Badge
                              variant="outline"
                              className="border-gold/45 bg-gold-soft text-forest"
                            >
                              Awaiting Payment
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}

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
