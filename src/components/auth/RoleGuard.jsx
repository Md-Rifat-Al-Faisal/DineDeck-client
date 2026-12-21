"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

export function RoleGuard({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isUnauthenticated = !loading && !user;
  const isUnauthorized =
    !loading &&
    Boolean(user) &&
    Boolean(allowedRoles?.length) &&
    !allowedRoles.includes(user.role);

  useEffect(() => {
    if (isUnauthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/")}`);
    } else if (isUnauthorized) {
      router.replace("/unauthorized");
    }
  }, [isUnauthenticated, isUnauthorized, pathname, router]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center px-6 py-16">
        <div className="w-full max-w-2xl space-y-5">
          <div className="space-y-2.5">
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-4 w-72" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (isUnauthenticated || isUnauthorized) {
    return null;
  }

  return children;
}

export default RoleGuard;
