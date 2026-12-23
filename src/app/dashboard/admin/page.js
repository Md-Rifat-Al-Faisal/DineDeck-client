"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Package,
  RefreshCw,
  TrendingUp,
  Users,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UI } from "@/lib/ui-theme";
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

function RevenueChartTooltip({ active, payload, label }) {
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
        <span className="text-muted-foreground">Settled Revenue:</span>
        <span className="font-semibold tabular-nums text-foreground">
          ৳{value.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

function BookingsChartTooltip({ active, payload, label }) {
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
          style={{ backgroundColor: UI.chart.secondary }}
        />
        <span className="text-muted-foreground">Volume:</span>
        <span className="font-semibold tabular-nums text-foreground">
          {value.toLocaleString()} {value === 1 ? "booking" : "bookings"}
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
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-28 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
      <Skeleton className="h-80 w-full rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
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
        const res = await apiGet("/api/analytics/admin", { auth: true });
        if (!active) return;
        setFetchState({
          key: reloadKey,
          analytics: res?.data || null,
          error: "",
        });
      } catch (err) {
        if (!active) return;
        const msg = err?.message || "Failed to load admin analytics.";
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

  const users = analytics?.users || {
    totalUsers: 0,
    customers: 0,
    managers: 0,
    admins: 0,
  };

  const summary = analytics?.summary || {
    totalPackages: 0,
    activePackages: 0,
    activeCategories: 0,
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    completedBookings: 0,
    awaitingPaymentCount: 0,
    awaitingPaymentAmount: 0,
    totalRevenue: 0,
    paidTransactions: 0,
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

  const monthlyBookings = useMemo(() => {
    const rows = Array.isArray(analytics?.monthlyBookings)
      ? analytics.monthlyBookings
      : [];
    return rows.map((row) => ({
      month: row.month,
      bookings: Number(row.bookings || 0),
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

  const topPackages = Array.isArray(analytics?.topPackages)
    ? analytics.topPackages
    : [];
  const topManagers = Array.isArray(analytics?.topManagers)
    ? analytics.topManagers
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
              Unable to Load Platform Analytics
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

  const totalPackagesCount = Number(
    summary.totalPackages ?? summary.activePackages ?? 0
  );

  const kpiCards = [
    {
      label: "Total Customers",
      value: Number(users.customers || 0).toLocaleString(),
      subtext: `${Number(users.totalUsers || 0)} total platform accounts`,
      icon: Users,
      accent: "border-gold/30 bg-forest/8 text-forest",
    },
    {
      label: "Catering Managers",
      value: Number(users.managers || 0).toLocaleString(),
      subtext: "Authorized catering partners",
      icon: Briefcase,
      accent: "border-gold/40 bg-gold-soft text-forest",
    },
    {
      label: "Total Packages",
      value: totalPackagesCount.toLocaleString(),
      subtext: `${Number(summary.activePackages || 0)} live · ${Number(summary.activeCategories || 0)} categories`,
      icon: Package,
      accent: "border-sage/35 bg-sage-soft text-forest",
    },
    {
      label: "Total Bookings",
      value: Number(summary.totalBookings || 0).toLocaleString(),
      subtext: `${Number(summary.confirmedBookings || 0)} confirmed · ${Number(summary.pendingBookings || 0)} pending`,
      icon: CalendarCheck,
      accent: "border-terracotta/30 bg-terracotta/10 text-terracotta",
    },
    {
      label: "Completed Events",
      value: Number(summary.completedBookings || 0).toLocaleString(),
      subtext:
        Number(summary.awaitingPaymentCount || 0) > 0
          ? `${Number(summary.awaitingPaymentCount)} awaiting payment`
          : "All completed events settled",
      icon: CheckCircle2,
      accent: "border-gold/30 bg-forest/8 text-forest",
    },
    {
      label: "Platform Revenue (৳)",
      value: `৳${Number(summary.totalRevenue || 0).toLocaleString()}`,
      subtext: `${Number(summary.paidTransactions || 0)} paid · ৳${Number(summary.awaitingPaymentAmount || 0).toLocaleString()} awaiting`,
      icon: Wallet,
      accent: "border-gold/45 bg-forest text-gold",
    },
  ];

  return (
    <div className={UI.page.dashboard}>
      <div className={UI.section.dashboardHeader}>
        <div className="space-y-1">
          <h2 className={UI.section.dashboardTitle}>Platform Overview</h2>
          <p className={UI.section.dashboardSubtitle}>
            Monitor customers, catering managers, packages, booking trends, and
            verified platform revenue across DineDeck.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/admin/bookings"
            className={buttonVariants({ variant: "outline", size: "default" })}
          >
            <CalendarCheck className="size-4" />
            All Bookings
          </Link>
          <Link
            href="/dashboard/admin/transactions"
            className={buttonVariants({ variant: "default", size: "default" })}
          >
            <CreditCard className="size-4" />
            Transactions
          </Link>
        </div>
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
            <CardTitle className="font-heading text-lg">
              Monthly Revenue
            </CardTitle>
            <CardDescription>
              Paid platform transactions grouped by month (৳ BDT)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {monthlyRevenue.length === 0 ? (
              <div className={UI.card.chartEmpty}>
                <CreditCard className="mb-2 size-8 text-sage/70" />
                <p className="text-sm font-medium text-foreground">
                  No revenue history yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Monthly revenue bars appear once paid transactions settle.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyRevenue}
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
                      content={<RevenueChartTooltip />}
                    />
                    <Bar
                      dataKey="revenue"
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
            <CardTitle className="font-heading text-lg">
              Monthly Bookings
            </CardTitle>
            <CardDescription>
              Total customer booking volume created per month
            </CardDescription>
          </CardHeader>
          <CardContent>
            {monthlyBookings.length === 0 ? (
              <div className={UI.card.chartEmpty}>
                <CalendarCheck className="mb-2 size-8 text-sage/70" />
                <p className="text-sm font-medium text-foreground">
                  No booking volume yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Monthly booking counts appear once customers place orders.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyBookings}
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
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: UI.chart.axis }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: UI.chart.cursor }}
                      content={<BookingsChartTooltip />}
                    />
                    <Bar
                      dataKey="bookings"
                      fill={UI.chart.secondary}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className={UI.card.default}>
        <CardHeader>
          <CardTitle className="font-heading text-lg">
            Booking Status Distribution
          </CardTitle>
          <CardDescription>
            Platform-wide breakdown of bookings across lifecycle stages
          </CardDescription>
        </CardHeader>
        <CardContent>
          {statusDistribution.length === 0 ? (
            <div className={UI.card.chartEmpty}>
              <ClipboardList className="mb-2 size-8 text-sage/70" />
              <p className="text-sm font-medium text-foreground">
                No booking activity yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Status distribution appears once customers submit bookings.
              </p>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="47%"
                    innerRadius={58}
                    outerRadius={94}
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className={UI.table.card}>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
            <div className="space-y-1">
              <CardTitle className="font-heading text-lg">
                Top Packages
              </CardTitle>
              <CardDescription>
                Most booked catering packages across the platform
              </CardDescription>
            </div>
            <Link
              href="/dashboard/admin/packages"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Manage Packages
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {topPackages.length === 0 ? (
              <div className="p-6">
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-10 text-center">
                  <TrendingUp className="mb-3 size-8 text-sage/70" />
                  <p className="font-heading text-base font-medium text-foreground">
                    No package data yet
                  </p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Package</TableHead>
                    <TableHead className="text-right">Bookings</TableHead>
                    <TableHead className="pr-4 text-right">
                      Paid Revenue
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topPackages.map((pkg, idx) => (
                    <TableRow key={pkg.packageId || idx}>
                      <TableCell className="pl-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "flex size-6 shrink-0 items-center justify-center rounded-md border text-[11px] font-semibold",
                              idx === 0
                                ? "border-gold/45 bg-forest text-gold"
                                : "border-gold/30 bg-gold-soft/50 text-forest"
                            )}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-medium text-foreground">
                            {pkg.packageName || "Catering Package"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {Number(pkg.bookingsCount || 0).toLocaleString()}
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <Badge
                          variant="outline"
                          className="border-gold/40 bg-gold-soft/55 font-heading tabular-nums text-forest"
                        >
                          ৳{Number(pkg.totalRevenue || 0).toLocaleString()}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className={UI.table.card}>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
            <div className="space-y-1">
              <CardTitle className="font-heading text-lg">
                Top Catering Managers
              </CardTitle>
              <CardDescription>
                Highest-earning catering partners by paid revenue
              </CardDescription>
            </div>
            <Link
              href="/dashboard/admin/managers"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View Managers
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {topManagers.length === 0 ? (
              <div className="p-6">
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-10 text-center">
                  <Briefcase className="mb-3 size-8 text-sage/70" />
                  <p className="font-heading text-base font-medium text-foreground">
                    No manager revenue yet
                  </p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Caterer</TableHead>
                    <TableHead className="text-right">Txns</TableHead>
                    <TableHead className="pr-4 text-right">
                      Paid Revenue
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topManagers.map((mgr, idx) => (
                    <TableRow key={mgr.managerId || idx}>
                      <TableCell className="pl-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "flex size-6 shrink-0 items-center justify-center rounded-md border text-[11px] font-semibold",
                              idx === 0
                                ? "border-gold/45 bg-forest text-gold"
                                : "border-gold/30 bg-gold-soft/50 text-forest"
                            )}
                          >
                            {idx + 1}
                          </span>
                          <div>
                            <div className="font-medium text-foreground">
                              {mgr.businessName ||
                                mgr.name ||
                                "Catering Manager"}
                            </div>
                            {mgr.businessName && mgr.name ? (
                              <div className="text-xs text-muted-foreground">
                                {mgr.name}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {Number(mgr.paidTransactions || 0).toLocaleString()}
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <Badge
                          variant="outline"
                          className="border-gold/40 bg-gold-soft/55 font-heading tabular-nums text-forest"
                        >
                          ৳{Number(mgr.totalRevenue || 0).toLocaleString()}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
