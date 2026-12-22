"use client";

import { Suspense } from "react";
import {
  Briefcase,
  CalendarCheck,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  Package,
  UserCog,
  Users,
} from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Skeleton } from "@/components/ui/skeleton";

const ADMIN_NAV_ITEMS = [
  {
    label: "Overview",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Categories",
    href: "/dashboard/admin/categories",
    icon: FolderTree,
  },
  {
    label: "Managers",
    href: "/dashboard/admin/managers",
    icon: Briefcase,
  },
  {
    label: "Customers",
    href: "/dashboard/admin/customers",
    icon: Users,
  },
  {
    label: "Packages",
    href: "/dashboard/admin/packages",
    icon: Package,
  },
  {
    label: "All Bookings",
    href: "/dashboard/admin/bookings",
    icon: CalendarCheck,
  },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: CreditCard,
  },
  {
    label: "Profile",
    href: "/dashboard/admin/profile",
    icon: UserCog,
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

export default function AdminDashboardLayout({ children }) {
  return (
    <Suspense fallback={<DashboardLayoutFallback />}>
      <RoleGuard allowedRoles={["admin"]}>
        <DashboardShell
          title="Admin Dashboard"
          roleLabel="Admin"
          navItems={ADMIN_NAV_ITEMS}
        >
          {children}
        </DashboardShell>
      </RoleGuard>
    </Suspense>
  );
}
