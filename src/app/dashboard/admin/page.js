"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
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
      <Skeleton className="h-80 w-full rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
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
      .map((row) => ({
        status: row.status,
        name: STATUS_LABELS[row.status] || row.status,
        count: Number(row.count || 0),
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
      <Card className="border-destructive/40 bg-destructive/5">
        <CardContent className="flex flex-col items-center justify-center gap-4 py-12 text-center">
          <AlertCircle className="size-10 text-destructive" />
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-semibold text-foreground">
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
    },
    {
      label: "Catering Managers",
      value: Number(users.managers || 0).toLocaleString(),
      subtext: "Authorized catering partners",
      icon: Briefcase,
    },
    {
      label: "Total Packages",
      value: totalPackagesCount.toLocaleString(),
      subtext: `${Number(summary.activePackages || 0)} live · ${Number(summary.activeCategories || 0)} categories`,
      icon: Package,
    },
    {
      label: "Total Bookings",
      value: Number(summary.totalBookings || 0).toLocaleString(),
      subtext: `${Number(summary.confirmedBookings || 0)} confirmed · ${Number(summary.pendingBookings || 0)} pending`,
      icon: CalendarCheck,
    },
    {
      label: "Completed Events",
      value: Number(summary.completedBookings || 0).toLocaleString(),
      subtext:
        Number(summary.awaitingPaymentCount || 0) > 0
          ? `${Number(summary.awaitingPaymentCount)} awaiting payment`
          : "All completed events settled",
      icon: CheckCircle2,
    },
    {
      label: "Platform Revenue (৳)",
      value: `৳${Number(summary.totalRevenue || 0).toLocaleString()}`,
      subtext: `${Number(summary.paidTransactions || 0)} paid · ৳${Number(summary.awaitingPaymentAmount || 0).toLocaleString()} awaiting`,
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Platform Overview
          </h2>
          <p className="text-sm text-muted-foreground">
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
              Paid platform transactions grouped by month (৳ BDT)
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
              Monthly Bookings
            </CardTitle>
            <CardDescription>
              Total customer booking volume created per month
            </CardDescription>
          </CardHeader>
          <CardContent>
            {monthlyBookings.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 p-6 text-center">
                <CalendarCheck className="mb-2 size-8 text-muted-foreground/50" />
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
                    <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip
                      formatter={(val) => [
                        `${Number(val || 0)} bookings`,
                        "Bookings",
                      ]}
                    />
                    <Bar
                      dataKey="bookings"
                      fill="#0F766E"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/80">
        <CardHeader>
          <CardTitle className="font-serif text-lg">
            Booking Status Distribution
          </CardTitle>
          <CardDescription>
            Platform-wide breakdown of bookings across lifecycle stages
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
                    cy="48%"
                    innerRadius={56}
                    outerRadius={92}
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/80">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="font-serif text-lg">Top Packages</CardTitle>
              <CardDescription>
                Most booked catering packages across the platform
              </CardDescription>
            </div>
            <Link
              href="/dashboard/admin/packages"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Manage Packages
            </Link>
          </CardHeader>
          <CardContent>
            {topPackages.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-10 text-center">
                <TrendingUp className="mb-3 size-8 text-muted-foreground/50" />
                <p className="font-serif text-base font-medium text-foreground">
                  No package data yet
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Package</TableHead>
                    <TableHead className="text-right">Bookings</TableHead>
                    <TableHead className="text-right">Paid Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topPackages.map((pkg, idx) => (
                    <TableRow key={pkg.packageId || idx}>
                      <TableCell className="font-medium">
                        {pkg.packageName || "Catering Package"}
                      </TableCell>
                      <TableCell className="text-right">
                        {Number(pkg.bookingsCount || 0).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="secondary">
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

        <Card className="border-border/80">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="font-serif text-lg">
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
            </Link>
          </CardHeader>
          <CardContent>
            {topManagers.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-10 text-center">
                <Briefcase className="mb-3 size-8 text-muted-foreground/50" />
                <p className="font-serif text-base font-medium text-foreground">
                  No manager revenue yet
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Caterer</TableHead>
                    <TableHead className="text-right">Txns</TableHead>
                    <TableHead className="text-right">Paid Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topManagers.map((mgr, idx) => (
                    <TableRow key={mgr.managerId || idx}>
                      <TableCell>
                        <div className="font-medium">
                          {mgr.businessName || mgr.name || "Catering Manager"}
                        </div>
                        {mgr.businessName && mgr.name ? (
                          <div className="text-xs text-muted-foreground">
                            {mgr.name}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-right">
                        {Number(mgr.paidTransactions || 0).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="secondary">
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
