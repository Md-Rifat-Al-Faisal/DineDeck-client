"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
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
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";
import { cn } from "cn";

const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  rejected: "Rejected",
};

const STATUS_CHART_COLORS = {
  confirmed: "#183D32",
  completed: "#2E6F5E",
  pending: "#C6A36A",
  preparation: "#8B9B80",
  in_progress: "#B85C42",
  cancelled: "#9E4B33",
  rejected: "#5B645E",
};

const PAYMENT_LABELS = {
  unpaid: "Unpaid",
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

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

function SpendingChartTooltip({ active, payload, label }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) {
    return null;
  }
  const value = Number(payload[0]?.value || 0);
  return (
    <div className="rounded-xl border border-gold/40 bg-card px-3.5 py-2.5 text-xs shadow-lg">
      <p className="font-heading text-xs font-semibold text-forest">{label}</p>
      <div className="mt-1.5 flex items-center gap-2">
        <span
          className="size-2.5 rounded-full"
          style={{ backgroundColor: UI.chart.primary }}
        />
        <span className="text-muted-foreground">Verified Paid:</span>
        <span className="font-semibold tabular-nums text-foreground">
          ৳{value.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

function StatusChartTooltip({ active, payload }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) {
    return null;
  }
  const item = payload[0];
  const count = Number(item?.value || 0);
  const color = item?.payload?.fill || UI.chart.primary;
  return (
    <div className="rounded-xl border border-gold/40 bg-card px-3.5 py-2.5 text-xs shadow-lg">
      <div className="flex items-center gap-2">
        <span
          className="size-2.5 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="font-heading font-semibold text-forest">
          {item?.name}
        </span>
      </div>
      <p className="mt-1 tabular-nums text-muted-foreground">
        <span className="font-semibold text-foreground">{count}</span>{" "}
        {count === 1 ? "booking" : "bookings"}
      </p>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
  const reduceMotion = useReducedMotion();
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
      .map((row, idx) => ({
        status: row.status,
        name: STATUS_LABELS[row.status] || row.status,
        count: Number(row.count || 0),
        fill:
          STATUS_CHART_COLORS[row.status] ||
          UI.chart.series[idx % UI.chart.series.length],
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
      <Card className={UI.card.error}>
        <CardContent className="flex flex-col items-center justify-center gap-4 py-12 text-center">
          <AlertCircle className="size-10 text-destructive" />
          <div className="space-y-1">
            <h2 className="font-heading text-xl font-semibold text-foreground">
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

  const totalPaidValue = Number(summary.totalPaid ?? summary.totalSpent ?? 0);

  const kpiCards = [
    {
      label: "Total Bookings",
      value: Number(summary.totalBookings || 0).toLocaleString(),
      subtext: "All catering requests placed",
      icon: CalendarDays,
      accent: "border-gold/30 bg-forest/8 text-forest",
    },
    {
      label: "Pending Requests",
      value: Number(summary.pendingRequests || 0).toLocaleString(),
      subtext: "Awaiting caterer response",
      icon: Clock,
      accent: "border-gold/40 bg-gold-soft text-forest",
    },
    {
      label: "Confirmed Bookings",
      value: Number(summary.confirmedBookings || 0).toLocaleString(),
      subtext: `${Number(summary.activeBookings || 0)} active in pipeline`,
      icon: CalendarCheck,
      accent: "border-sage/35 bg-sage-soft text-forest",
    },
    {
      label: "Completed Events",
      value: Number(summary.completedBookings || 0).toLocaleString(),
      subtext:
        Number(summary.pendingPaymentCount || 0) > 0
          ? `${Number(summary.pendingPaymentCount)} awaiting payment`
          : "All completed events settled",
      icon: CheckCircle2,
      accent: "border-gold/30 bg-forest/8 text-forest",
    },
    {
      label: "Total Paid (৳)",
      value: `৳${totalPaidValue.toLocaleString()}`,
      subtext: `${Number(summary.paidTransactions || 0)} verified payments`,
      icon: Wallet,
      accent: "border-terracotta/30 bg-terracotta/10 text-terracotta",
      wideOnTablet: true,
    },
  ];

  return (
    <div className={UI.page.dashboard}>
      <div className={UI.section.dashboardHeader}>
        <div className="space-y-1">
          <h2 className={UI.section.dashboardTitle}>
            Event &amp; Spending Overview
          </h2>
          <p className={UI.section.dashboardSubtitle}>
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpiCards.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.2,
                delay: reduceMotion ? 0 : idx * 0.03,
                ease: "easeOut",
              }}
              className={cn(kpi.wideOnTablet && "sm:col-span-2 lg:col-span-1")}
            >
              <Card className={cn("h-full", UI.card.kpi)}>
                <CardContent className={UI.card.kpiBody}>
                  <div className="min-w-0 space-y-1">
                    <p className={UI.card.kpiLabel}>{kpi.label}</p>
                    <p className={UI.card.kpiValue}>{kpi.value}</p>
                    <p className={UI.card.kpiSubtext}>{kpi.subtext}</p>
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
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className={UI.card.default}>
          <CardHeader>
            <CardTitle className="font-heading text-lg text-foreground">
              Monthly Spending
            </CardTitle>
            <CardDescription>
              Verified paid totals grouped by payment date (৳ BDT)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {monthlySpending.length === 0 ? (
              <div className={UI.card.chartEmpty}>
                <CreditCard className="mb-2 size-8 text-sage/70" />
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
                    <CartesianGrid
                      stroke={UI.chart.grid}
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: UI.chart.axis }}
                      axisLine={{ stroke: UI.chart.grid }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: UI.chart.axis }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) =>
                        `৳${Number(val).toLocaleString()}`
                      }
                    />
                    <Tooltip
                      cursor={{ fill: UI.chart.cursor }}
                      content={<SpendingChartTooltip />}
                    />
                    <Bar
                      dataKey="amount"
                      fill={UI.chart.primary}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className={UI.card.default}>
          <CardHeader>
            <CardTitle className="font-heading text-lg text-foreground">
              Booking Status Distribution
            </CardTitle>
            <CardDescription>
              Breakdown of all your booking requests by stage
            </CardDescription>
          </CardHeader>
          <CardContent>
            {statusDistribution.length === 0 ? (
              <div className={UI.card.chartEmpty}>
                <CalendarDays className="mb-2 size-8 text-sage/70" />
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
                      cy="46%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    >
                      {statusDistribution.map((entry) => (
                        <Cell key={entry.status} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<StatusChartTooltip />} />
                    <Legend
                      verticalAlign="bottom"
                      height={28}
                      iconType="circle"
                      wrapperStyle={{ fontSize: "12px", color: UI.chart.axis }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className={UI.card.default}>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
          <div className="space-y-1">
            <CardTitle className="font-heading text-lg">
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
        <CardContent className="pt-4">
          {recentBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-10 text-center">
              <UtensilsCrossed className="mb-3 size-8 text-sage/70" />
              <p className="font-heading text-base font-medium text-foreground">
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
                  <div className="min-w-0 space-y-1.5">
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
                      <Badge
                        variant="outline"
                        className={getStatusBadgeClass(
                          b.paymentStatus || "unpaid",
                          "unpaid"
                        )}
                      >
                        {PAYMENT_LABELS[b.paymentStatus] ||
                          b.paymentStatus ||
                          "Unpaid"}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-3.5 text-forest" />
                        {formatEventDate(b.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-3.5 text-sage" />
                        {b.guestCount} guests
                      </span>
                      {b.location ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5 text-terracotta" />
                          {b.location}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="font-heading text-base font-semibold tabular-nums text-forest">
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
