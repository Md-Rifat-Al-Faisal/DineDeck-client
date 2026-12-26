"use client";

import { Suspense } from "react";
import {
  Building2,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Package,
  Star,
} from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Skeleton } from "@/components/ui/skeleton";

const MANAGER_NAV_ITEMS = [
  {
    label: "Overview",
    href: "/dashboard/manager",
    icon: LayoutDashboard,
  },
  {
    label: "My Packages",
    href: "/dashboard/manager/packages",
    icon: Package,
  },
  {
    label: "Booking Requests",
    href: "/dashboard/manager/bookings",
    icon: ClipboardList,
  },
  {
    label: "Active Events",
    href: "/dashboard/manager/events",
    icon: CalendarCheck,
  },
  {
    label: "Event Calendar",
    href: "/dashboard/manager/calendar",
    icon: CalendarDays,
  },
  {
    label: "Revenue & Payments",
    href: "/dashboard/manager/payments",
    icon: CreditCard,
  },
  {
    label: "Reviews",
    href: "/dashboard/manager/reviews",
    icon: Star,
  },
  {
    label: "Business Profile",
    href: "/dashboard/manager/profile",
    icon: Building2,
  },
];

function DashboardLayoutFallback() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl space-y-5">
        <Skeleton className="h-8 w-52" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
    </div>
  );
}

export default function ManagerDashboardLayout({ children }) {
  return (
    <Suspense fallback={<DashboardLayoutFallback />}>
      <RoleGuard allowedRoles={["manager"]}>
        <DashboardShell
          title="Manager Dashboard"
          roleLabel="Manager"
          navItems={MANAGER_NAV_ITEMS}
        >
          {children}
        </DashboardShell>
      </RoleGuard>
    </Suspense>
  );
}
