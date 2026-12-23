"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Package,
  RefreshCw,
  TrendingUp,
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

const PIE_COLORS = [
  "#B45309",
  "#D97706",
  "#0F766E",
  "#2563EB",
  "#16A34A",
  "#DC2626",
  "#78716C",
];

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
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

export default function ManagerOverviewPage() {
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
        const res = await apiGet("/api/analytics/manager", { auth: true });
        if (!active) return;
        setFetchState({
          key: reloadKey,
          analytics: res?.data || null,
          error: "",
        });
      } catch (err) {
        if (!active) return;
        const msg = err?.message || "Failed to load manager analytics.";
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
    totalPackages: 0,
    totalBookings: 0,
    pendingRequests: 0,
    confirmedBookings: 0,
    activeEvents: 0,
    completedEvents: 0,
    totalRevenue: 0,
    paidTransactions: 0,
    awaitingPaymentCount: 0,
    awaitingPaymentAmount: 0,
  };

  const monthlyRevenue = useMemo(() => {
    const rows = Array.isArray(analytics?.monthlyRevenue)
      ? analytics.monthlyRevenue
      : [];
    return rows.map((row) => ({
      month: row.month,
      revenue: Number(row.revenue || 0),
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

  const topPackages = Array.isArray(analytics?.topPackages)
    ? analytics.topPackages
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
              Unable to Load Manager Analytics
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

  const kpiCards = [
    {
      label: "Total Packages",
      value: Number(summary.totalPackages || 0).toLocaleString(),
      subtext: "Owned catering menus",
      icon: Package,
    },
    {
      label: "Booking Requests",
      value: Number(summary.pendingRequests || 0).toLocaleString(),
      subtext: `Pending · ${Number(summary.totalBookings || 0)} total bookings`,
      icon: ClipboardList,
    },
    {
      label: "Confirmed Bookings",
      value: Number(summary.confirmedBookings || 0).toLocaleString(),
      subtext: `${Number(summary.activeEvents || 0)} active in kitchen pipeline`,
      icon: CalendarCheck,
    },
    {
      label: "Completed Events",
      value: Number(summary.completedEvents || 0).toLocaleString(),
      subtext: "Delivered catering events",
      icon: CheckCircle2,
    },
    {
      label: "Total Revenue (৳)",
      value: `৳${Number(summary.totalRevenue || 0).toLocaleString()}`,
      subtext: `${Number(summary.paidTransactions || 0)} verified payments`,
      icon: Wallet,
    },
    {
      label: "Awaiting Payment (৳)",
      value: `৳${Number(summary.awaitingPaymentAmount || 0).toLocaleString()}`,
      subtext: `${Number(summary.awaitingPaymentCount || 0)} completed unpaid`,
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Catering Business Overview
          </h2>
          <p className="text-sm text-muted-foreground">
            Monitor booking requests, active event stages, and verified revenue
            performance.
          </p>
        </div>
        <Link
          href="/dashboard/manager/packages"
          className={buttonVariants({ variant: "default", size: "default" })}
        >
          <UtensilsCrossed className="size-4" />
          Manage Packages
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
              Monthly Revenue
            </CardTitle>
            <CardDescription>
              Verified SSLCommerz revenue grouped by month (৳ BDT)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {monthlyRevenue.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 p-6 text-center">
                <CreditCard className="mb-2 size-8 text-muted-foreground/50" />
                <p className="text-sm font-medium text-foreground">
                  No revenue history yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Revenue appears here after customers pay for completed events.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyRevenue}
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
                        "Revenue",
                      ]}
                    />
                    <Bar
                      dataKey="revenue"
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
              Breakdown of all customer bookings by stage
            </CardDescription>
          </CardHeader>
          <CardContent>
            {statusDistribution.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 p-6 text-center">
                <ClipboardList className="mb-2 size-8 text-muted-foreground/50" />
                <p className="text-sm font-medium text-foreground">
                  No booking activity yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Booking status distribution appears once customers submit requests.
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
            <CardTitle className="font-serif text-lg">Top Packages</CardTitle>
            <CardDescription>
              Your highest-performing catering packages by bookings and paid revenue
            </CardDescription>
          </div>
          <Link
            href="/dashboard/manager/packages"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View All Packages
          </Link>
        </CardHeader>
        <CardContent>
          {topPackages.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-10 text-center">
              <TrendingUp className="mb-3 size-8 text-muted-foreground/50" />
              <p className="font-serif text-base font-medium text-foreground">
                No package booking data yet
              </p>
              <p className="mt-1 max-w-md text-xs text-muted-foreground">
                Create and publish catering packages to start receiving customer
                booking requests.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/70">
              {topPackages.map((pkg, idx) => (
                <div
                  key={pkg.packageId || idx}
                  className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-serif text-sm font-semibold text-primary">
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="font-medium text-foreground">
                        {pkg.packageName || "Catering Package"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {Number(pkg.bookingsCount || 0)} active or completed{" "}
                        {Number(pkg.bookingsCount) === 1 ? "booking" : "bookings"}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="w-fit font-serif text-sm">
                    ৳{Number(pkg.totalRevenue || 0).toLocaleString()} paid
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
