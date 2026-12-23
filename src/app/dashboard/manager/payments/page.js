"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  Receipt,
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

function getStatusClass(status) {
  switch (status) {
    case "paid":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "failed":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    default:
      return "border-border bg-secondary text-secondary-foreground";
  }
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
    },
    {
      label: "Pending Amount",
      value: `৳${Number(summary.pendingAmount || 0).toLocaleString()}`,
      icon: Clock,
    },
    {
      label: "Successful Transactions",
      value: Number(summary.successfulTransactions || 0).toLocaleString(),
      icon: CheckCircle2,
    },
    {
      label: "Awaiting Payment",
      value: Number(summary.awaitingPaymentCount || 0).toLocaleString(),
      icon: Receipt,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Revenue &amp; Payments
        </h2>
        <p className="text-sm text-muted-foreground">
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

          <Tabs defaultValue="received" className="space-y-4">
            <TabsList>
              <TabsTrigger value="received">
                Received Payments ({payments.length})
              </TabsTrigger>
              <TabsTrigger value="awaiting">
                Awaiting Customer Payment ({awaitingBookings.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="received">
              {payments.length === 0 ? (
                <Card className="border-border/80 bg-secondary/30 p-10 text-center">
                  <div className="mx-auto max-w-md space-y-2">
                    <CreditCard className="mx-auto size-10 text-muted-foreground/50" />
                    <h3 className="font-serif text-lg font-medium text-foreground">
                      No received payments yet
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Transactions appear here as soon as customers pay for
                      completed events.
                    </p>
                  </div>
                </Card>
              ) : (
                <Card className="border-border/80">
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="pl-4">Transaction ID</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Package</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead className="pr-4 text-right">Details</TableHead>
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
                            <TableCell className="font-semibold text-foreground">
                              ৳{Number(p.amount || 0).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={getStatusClass(p.status)}
                              >
                                {PAYMENT_STATUS_LABELS[p.status] || p.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {p.cardType || p.paymentMethod || "—"}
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
                                View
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
              {awaitingBookings.length === 0 ? (
                <Card className="border-border/80 bg-secondary/30 p-10 text-center">
                  <div className="mx-auto max-w-md space-y-2">
                    <CheckCircle2 className="mx-auto size-10 text-muted-foreground/50" />
                    <h3 className="font-serif text-lg font-medium text-foreground">
                      No unpaid completed events
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      All completed catering events have been settled by your
                      customers.
                    </p>
                  </div>
                </Card>
              ) : (
                <Card className="border-border/80">
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="pl-4">Package</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Event Date</TableHead>
                          <TableHead>Guests</TableHead>
                          <TableHead>Amount Due</TableHead>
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
                            <TableCell className="text-muted-foreground">
                              {b.guestCount}
                            </TableCell>
                            <TableCell className="font-semibold text-foreground">
                              ৳{Number(b.totalAmount || 0).toLocaleString()}
                            </TableCell>
                            <TableCell className="pr-4 text-right">
                              <Badge variant="secondary">
                                Awaiting Payment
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
