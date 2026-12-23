"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, CreditCard, ExternalLink, Receipt } from "lucide-react";
import { toast } from "sonner";
import { apiGet } from "@/lib/api-client";
import { TransactionDetailsDialog } from "@/components/payments/TransactionDetailsDialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";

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

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadPayments() {
      try {
        const res = await apiGet("/api/payments/mine", { auth: true });
        if (!active) return;
        setPayments(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load payment history.");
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

  return (
    <div className={UI.page.dashboard}>
      <div className="space-y-1">
        <h2 className={UI.section.dashboardTitle}>Payment History</h2>
        <p className={UI.section.dashboardSubtitle}>
          All SSLCommerz payment transactions linked to your completed catering
          bookings.
        </p>
      </div>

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
          <div className="mx-auto max-w-md space-y-3">
            <CreditCard className="mx-auto size-10 text-sage/70" />
            <h3 className="font-heading text-xl font-medium text-foreground">
              No payment transactions yet
            </h3>
            <p className="text-sm text-muted-foreground">
              With DineDeck&apos;s Pay-After-Completion policy, payment becomes
              available once your catering event is completed.
            </p>
            <Link
              href="/dashboard/customer/bookings"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View My Bookings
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
                    <TableHead className="pl-4">Transaction ID</TableHead>
                    <TableHead>Package</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Card / Method</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="pr-4 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="pl-4 font-mono text-xs font-medium text-foreground">
                        {p.transactionId || "—"}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {p.packageNameSnapshot ||
                          p.booking?.packageNameSnapshot ||
                          "Catering Booking"}
                      </TableCell>
                      <TableCell className="text-right font-heading font-semibold tabular-nums text-forest">
                        ৳{Number(p.amount || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={getStatusBadgeClass(p.status, "pending")}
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
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedTransaction(p)}
                          >
                            <Receipt className="size-3.5" />
                            Receipt
                          </Button>
                          {p.bookingId ? (
                            <Link
                              href={`/dashboard/customer/bookings/${p.bookingId}`}
                              className={buttonVariants({
                                variant: "ghost",
                                size: "sm",
                              })}
                            >
                              Booking
                              <ExternalLink className="size-3.5" />
                            </Link>
                          ) : null}
                        </div>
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
                <CardContent className="space-y-3.5 pt-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {p.packageNameSnapshot ||
                          p.booking?.packageNameSnapshot ||
                          "Catering Booking"}
                      </p>
                      <p className="mt-0.5 break-all font-mono text-xs text-muted-foreground">
                        {p.transactionId || "—"}
                      </p>
                    </div>
                    <p className="shrink-0 font-heading text-base font-semibold tabular-nums text-forest">
                      ৳{Number(p.amount || 0).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className={getStatusBadgeClass(p.status, "pending")}
                    >
                      {PAYMENT_STATUS_LABELS[p.status] || p.status}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {p.cardType || p.paymentMethod || "SSLCommerz"}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-lg bg-secondary/45 px-3 py-2 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5 text-forest" />
                    <span>{formatDate(p.paidAt || p.createdAt)}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedTransaction(p)}
                      className="w-full"
                    >
                      <Receipt className="size-3.5" />
                      Receipt
                    </Button>
                    {p.bookingId ? (
                      <Link
                        href={`/dashboard/customer/bookings/${p.bookingId}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                          className: "w-full",
                        })}
                      >
                        Booking
                        <ExternalLink className="size-3.5" />
                      </Link>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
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
