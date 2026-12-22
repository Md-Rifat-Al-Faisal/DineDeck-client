"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, ExternalLink } from "lucide-react";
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

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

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
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Payment History
        </h2>
        <p className="text-sm text-muted-foreground">
          All SSLCommerz payment transactions linked to your completed catering
          bookings.
        </p>
      </div>

      {loading ? (
        <Card className="border-border/80">
          <CardContent className="space-y-3 pt-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className="h-12 w-full rounded-lg" />
            ))}
          </CardContent>
        </Card>
      ) : payments.length === 0 ? (
        <Card className="border-border/80 bg-secondary/30 p-10 text-center">
          <div className="mx-auto max-w-md space-y-3">
            <CreditCard className="mx-auto size-10 text-muted-foreground/50" />
            <h3 className="font-serif text-xl font-medium text-foreground">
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
        <Card className="border-border/80">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Transaction ID</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Card / Method</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="pr-4 text-right">Booking</TableHead>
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
                      <Link
                        href={`/dashboard/customer/bookings/${p.bookingId}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        View Booking
                        <ExternalLink className="size-3.5" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
