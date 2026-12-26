"use client";

import { Suspense } from "react";
import {
  CalendarDays,
  CreditCard,
  Heart,
  LayoutDashboard,
  User,
  UtensilsCrossed,
} from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Skeleton } from "@/components/ui/skeleton";

const CUSTOMER_NAV_ITEMS = [
  {
    label: "Overview",
    href: "/dashboard/customer",
    icon: LayoutDashboard,
  },
  {
    label: "Explore Packages",
    href: "/dashboard/customer/packages",
    icon: UtensilsCrossed,
  },
  {
    label: "Saved Menus",
    href: "/dashboard/customer/wishlist",
    icon: Heart,
  },
  {
    label: "My Bookings",
    href: "/dashboard/customer/bookings",
    icon: CalendarDays,
  },
  {
    label: "Payments",
    href: "/dashboard/customer/payments",
    icon: CreditCard,
  },
  {
    label: "Profile",
    href: "/dashboard/customer/profile",
    icon: User,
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

export default function CustomerDashboardLayout({ children }) {
  return (
    <Suspense fallback={<DashboardLayoutFallback />}>
      <RoleGuard allowedRoles={["customer"]}>
        <DashboardShell
          title="Customer Dashboard"
          roleLabel="Customer"
          navItems={CUSTOMER_NAV_ITEMS}
        >
          {children}
        </DashboardShell>
      </RoleGuard>
    </Suspense>
  );
}
