"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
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

function formatDateTime(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getStatusBadgeClass(status) {
  switch (status) {
    case "paid":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "refunded":
      return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400";
    case "pending":
      return "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300";
    case "failed":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    default:
      return "";
  }
}

export function TransactionDetailsDialog({ payment, open, onOpenChange }) {
  const targetTranId =
    open && payment?.transactionId ? String(payment.transactionId) : "";
  const [fetched, setFetched] = useState({ key: "", data: null });

  useEffect(() => {
    if (!targetTranId) {
      return;
    }

    let active = true;

    apiGet(
      `/api/payments/transaction/${encodeURIComponent(targetTranId)}`,
      { auth: true }
    )
      .then((res) => {
        if (active) {
          setFetched({ key: targetTranId, data: res?.data || null });
        }
      })
      .catch(() => {
        if (active) {
          setFetched({ key: targetTranId, data: null });
        }
      });

    return () => {
      active = false;
    };
  }, [targetTranId]);

  const loading = Boolean(targetTranId) && fetched.key !== targetTranId;
  const freshPayment =
    targetTranId && fetched.key === targetTranId ? fetched.data : null;
  const record = freshPayment || payment;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            Transaction Details
          </DialogTitle>
          <DialogDescription>
            Verified SSLCommerz settlement and associated catering event summary
          </DialogDescription>
        </DialogHeader>

        {record ? (
          <div className="space-y-4 text-sm">
            {loading ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin text-primary" />
                <span>Refreshing verified record...</span>
              </div>
            ) : null}

            <div className="space-y-2.5 rounded-xl border border-border/80 bg-secondary/35 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Transaction ID</span>
                <span className="font-mono text-xs font-medium text-foreground">
                  {record.transactionId || "—"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Status</span>
                <Badge
                  variant="outline"
                  className={`capitalize ${getStatusBadgeClass(record.status)}`}
                >
                  {record.status || "pending"}
                </Badge>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-serif text-base font-bold text-foreground">
                  ৳{Number(record.amount || 0).toLocaleString()}{" "}
                  {record.currency || "BDT"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="font-medium text-foreground">
                  {record.cardType || record.paymentMethod || "SSLCommerz"}
                </span>
              </div>

              {record.bankTranId ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Bank Reference</span>
                  <span className="font-mono text-xs text-foreground">
                    {record.bankTranId}
                  </span>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Initiated At</span>
                <span className="text-xs text-foreground">
                  {formatDateTime(record.createdAt)}
                </span>
              </div>

              {record.paidAt ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Verified Paid At</span>
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {formatDateTime(record.paidAt)}
                  </span>
                </div>
              ) : null}

              {record.refundedAt ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Refunded At</span>
                  <span className="text-xs text-amber-700 dark:text-amber-400">
                    {formatDateTime(record.refundedAt)}
                  </span>
                </div>
              ) : null}
            </div>

            <Separator />

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border/70 bg-card p-3">
                <p className="text-xs text-muted-foreground">Customer</p>
                <p className="mt-0.5 font-medium text-foreground">
                  {record.customer?.name || "Customer"}
                </p>
                {record.customer?.email ? (
                  <p className="truncate text-xs text-muted-foreground">
                    {record.customer.email}
                  </p>
                ) : null}
              </div>

              <div className="rounded-xl border border-border/70 bg-card p-3">
                <p className="text-xs text-muted-foreground">Caterer</p>
                <p className="mt-0.5 font-medium text-foreground">
                  {record.manager?.businessName ||
                    record.manager?.name ||
                    "Catering Partner"}
                </p>
                {record.manager?.email ? (
                  <p className="truncate text-xs text-muted-foreground">
                    {record.manager.email}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="rounded-xl border border-border/70 bg-card p-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-muted-foreground">Booked Package</p>
                  <p className="mt-0.5 font-medium text-foreground">
                    {record.packageNameSnapshot ||
                      record.booking?.packageNameSnapshot ||
                      "Catering Package"}
                  </p>
                </div>
                {record.guestCount || record.booking?.guestCount ? (
                  <Badge variant="secondary">
                    {record.guestCount || record.booking?.guestCount} guests
                  </Badge>
                ) : null}
              </div>
              {record.eventDate || record.location ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {record.eventDate
                    ? `Event: ${formatDateTime(record.eventDate)}`
                    : ""}
                  {record.eventDate && record.location ? " · " : ""}
                  {record.location || ""}
                </p>
              ) : null}
            </div>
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
