"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  RefreshCw,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { apiGet } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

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

const PIE_COLORS = [
  "#B45309",
  "#D97706",
  "#0F766E",
  "#2563EB",
  "#16A34A",
  "#DC2626",
  "#78716C",
];

function formatEventDate(value) {
  if (!value) return "TBD";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "TBD";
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

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Skeleton key={idx} className="h-28 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

export default function CustomerOverviewPage() {
  const [reloadKey, setReloadKey] = useState(0);
  const [fetchState, setFetchState] = useState({
    key: -1,
    analytics: null,
    error: "",
  });

  useEffect(() => {
    let active = true;

    async function loadAnalytics() {
      try {
        const res = await apiGet("/api/analytics/customer", { auth: true });
        if (!active) return;
        setFetchState({
          key: reloadKey,
          analytics: res?.data || null,
          error: "",
        });
      } catch (err) {
        if (!active) return;
        const msg = err?.message || "Failed to load dashboard overview.";
        setFetchState((prev) => ({
          key: reloadKey,
          analytics: prev.analytics,
          error: msg,
        }));
        toast.error(msg);
      }
    }

    loadAnalytics();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const loading = fetchState.key !== reloadKey;
  const analytics = fetchState.analytics;
  const error = fetchState.key === reloadKey ? fetchState.error : "";

  const summary = analytics?.summary || {
    totalBookings: 0,
    pendingRequests: 0,
    confirmedBookings: 0,
    activeBookings: 0,
    completedBookings: 0,
    pendingPaymentCount: 0,
    totalPaid: 0,
    totalSpent: 0,
    paidTransactions: 0,
  };

  const monthlySpending = useMemo(() => {
    const rows = Array.isArray(analytics?.monthlySpending)
      ? analytics.monthlySpending
      : [];
    return rows.map((row) => ({
      month: row.month,
      amount: Number(row.amount || 0),
    }));
  }, [analytics]);

  const statusDistribution = useMemo(() => {
    const rows = Array.isArray(analytics?.statusDistribution)
      ? analytics.statusDistribution
      : [];
    return rows
      .filter((row) => Number(row.count) > 0)
      .map((row) => ({
        status: row.status,
        name: STATUS_LABELS[row.status] || row.status,
        count: Number(row.count || 0),
      }));
  }, [analytics]);

  const recentBookings = Array.isArray(analytics?.recentBookings)
    ? analytics.recentBookings
    : Array.isArray(analytics?.upcomingEvents)
      ? analytics.upcomingEvents
      : [];

  if (loading) {
    return <OverviewSkeleton />;
  }

  if (error && !analytics) {
    return (
      <Card className="border-destructive/40 bg-destructive/5">
        <CardContent className="flex flex-col items-center justify-center gap-4 py-12 text-center">
          <AlertCircle className="size-10 text-destructive" />
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-semibold text-foreground">
              Unable to Load Overview Metrics
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">{error}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            <RefreshCw className="size-4" />
            Retry Loading
          </Button>
        </CardContent>
      </Card>
    );
  }

  const totalPaidValue = Number(
    summary.totalPaid ?? summary.totalSpent ?? 0
  );

  const kpiCards = [
    {
      label: "Total Bookings",
      value: Number(summary.totalBookings || 0).toLocaleString(),
      subtext: "All catering requests placed",
      icon: CalendarDays,
    },
    {
      label: "Pending Requests",
      value: Number(summary.pendingRequests || 0).toLocaleString(),
      subtext: "Awaiting caterer response",
      icon: Clock,
    },
    {
      label: "Confirmed Bookings",
      value: Number(summary.confirmedBookings || 0).toLocaleString(),
      subtext: `${Number(summary.activeBookings || 0)} active in pipeline`,
      icon: CalendarCheck,
    },
    {
      label: "Completed Events",
      value: Number(summary.completedBookings || 0).toLocaleString(),
      subtext:
        Number(summary.pendingPaymentCount || 0) > 0
          ? `${Number(summary.pendingPaymentCount)} awaiting payment`
          : "All completed events settled",
      icon: CheckCircle2,
    },
    {
      label: "Total Paid (৳)",
      value: `৳${totalPaidValue.toLocaleString()}`,
      subtext: `${Number(summary.paidTransactions || 0)} verified payments`,
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Event &amp; Spending Overview
          </h2>
          <p className="text-sm text-muted-foreground">
            Track your catering requests, active preparation stages, and
            verified SSLCommerz settlements.
          </p>
        </div>
        <Link
          href="/packages"
          className={buttonVariants({ variant: "default", size: "default" })}
        >
          <UtensilsCrossed className="size-4" />
          Browse Packages
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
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
                  <p className="text-xs text-muted-foreground">{kpi.subtext}</p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/80">
          <CardHeader>
            <CardTitle className="font-serif text-lg">
              Monthly Spending
            </CardTitle>
            <CardDescription>
              Verified paid totals grouped by payment date (৳ BDT)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {monthlySpending.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 p-6 text-center">
                <CreditCard className="mb-2 size-8 text-muted-foreground/50" />
                <p className="text-sm font-medium text-foreground">
                  No spending history yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Payments appear here once completed catering events are paid.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlySpending}
                    margin={{ top: 8, right: 12, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      tickFormatter={(val) =>
                        `৳${Number(val).toLocaleString()}`
                      }
                    />
                    <Tooltip
                      formatter={(val) => [
                        `৳${Number(val || 0).toLocaleString()}`,
                        "Paid",
                      ]}
                    />
                    <Bar
                      dataKey="amount"
                      fill="#B45309"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader>
            <CardTitle className="font-serif text-lg">
              Booking Status Distribution
            </CardTitle>
            <CardDescription>
              Breakdown of all your booking requests by stage
            </CardDescription>
          </CardHeader>
          <CardContent>
            {statusDistribution.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 p-6 text-center">
                <CalendarDays className="mb-2 size-8 text-muted-foreground/50" />
                <p className="text-sm font-medium text-foreground">
                  No booking activity yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Submit a booking request to visualize status distribution.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius={50}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {statusDistribution.map((entry, idx) => (
                        <Cell
                          key={entry.status}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name) => [`${val} bookings`, name]}
                    />
                    <Legend verticalAlign="bottom" height={28} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/80">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="font-serif text-lg">
              Recent Bookings
            </CardTitle>
            <CardDescription>
              Your latest catering requests and their live workflow status
            </CardDescription>
          </div>
          <Link
            href="/dashboard/customer/bookings"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View All Bookings
            <ArrowRight className="size-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {recentBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-10 text-center">
              <UtensilsCrossed className="mb-3 size-8 text-muted-foreground/50" />
              <p className="font-serif text-base font-medium text-foreground">
                No bookings yet
              </p>
              <p className="mt-1 max-w-md text-xs text-muted-foreground">
                Explore verified catering packages across Dhaka and reserve a
                fixed-price menu for your next celebration.
              </p>
              <Link
                href="/packages"
                className={buttonVariants({
                  variant: "default",
                  size: "sm",
                  className: "mt-4",
                })}
              >
                Explore Packages
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border/70">
              {recentBookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col justify-between gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-foreground">
                        {b.packageNameSnapshot || "Catering Package"}
                      </span>
                      <Badge
                        variant="outline"
                        className={getStatusBadgeClass(b.status)}
                      >
                        {STATUS_LABELS[b.status] || b.status}
                      </Badge>
                      <Badge variant="secondary" className="text-[11px]">
                        {PAYMENT_LABELS[b.paymentStatus] ||
                          b.paymentStatus ||
                          "Unpaid"}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-3.5 text-primary" />
                        {formatEventDate(b.eventDate)}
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
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="font-serif text-base font-semibold text-foreground">
                      ৳{Number(b.totalAmount || 0).toLocaleString()}
                    </span>
                    <Link
                      href={`/dashboard/customer/bookings/${b.id}`}
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
