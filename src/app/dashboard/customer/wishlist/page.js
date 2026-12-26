"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Heart, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiGet } from "@/lib/api-client";
import {
  syncWishlistIds,
  useCustomerWishlistStore,
} from "@/lib/wishlist-store";
import { PackageCard } from "@/components/packages/PackageCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { UI } from "@/lib/ui-theme";

function WishlistGridSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <Card key={idx} className="overflow-hidden pt-0">
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <CardContent className="space-y-3 pt-4">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function CustomerWishlistPage() {
  const { user } = useAuth();
  const { savedIds, isStoreLoaded } = useCustomerWishlistStore();
  const [reloadKey, setReloadKey] = useState(0);
  const [resultState, setResultState] = useState({
    key: "",
    packages: [],
    error: "",
  });

  const userId = user?.id ? String(user.id) : "";
  const queryKey = `${userId}|${reloadKey}`;

  useEffect(() => {
    if (!userId) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function loadWishlist() {
      try {
        const res = await apiGet("/api/wishlist", {
          auth: true,
          signal: controller.signal,
        });
        if (!active) return;

        const items = Array.isArray(res?.data) ? res.data : [];
        const ids = Array.isArray(res?.packageIds)
          ? res.packageIds
          : items.map((pkg) => pkg?.id || pkg?.packageId).filter(Boolean);

        syncWishlistIds(userId, ids);
        setResultState({
          key: queryKey,
          packages: items,
          error: "",
        });
      } catch (err) {
        if (!active || err?.name === "AbortError") return;
        setResultState({
          key: queryKey,
          packages: [],
          error: err?.message || "Failed to load saved menus.",
        });
      }
    }

    loadWishlist();

    return () => {
      active = false;
      controller.abort();
    };
  }, [queryKey, userId]);

  const handleCardToggle = useCallback((pkgId, nextSaved) => {
    if (!nextSaved) {
      setResultState((prev) => ({
        ...prev,
        packages: prev.packages.filter(
          (item) => String(item.id) !== String(pkgId)
        ),
      }));
    }
  }, []);

  const loading = Boolean(userId) && resultState.key !== queryKey;
  const error = resultState.key === queryKey ? resultState.error : "";
  const visiblePackages = isStoreLoaded
    ? resultState.packages.filter((pkg) => savedIds.has(String(pkg.id)))
    : resultState.packages;

  return (
    <div className={UI.page.dashboard}>
      <div className={UI.section.dashboardHeader}>
        <div className="flex flex-col gap-1">
          <h2 className={UI.section.dashboardTitle}>Saved Menus</h2>
          <p className={UI.section.dashboardSubtitle}>
            Shortlisted chef-crafted menus ({visiblePackages.length}{" "}
            {visiblePackages.length === 1 ? "package" : "packages"} saved) with
            transparent fixed per-guest pricing.
          </p>
        </div>
        <Link
          href="/packages"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Browse All Menus
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>

      {loading ? (
        <WishlistGridSkeleton />
      ) : error ? (
        <Card className={UI.card.error}>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <p className="text-sm font-medium text-destructive">{error}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              <RefreshCw className="size-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      ) : visiblePackages.length === 0 ? (
        <Card className={UI.card.empty}>
          <div className="mx-auto flex max-w-md flex-col items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-full border border-gold/35 bg-gold-soft/50 text-terracotta">
              <Heart className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="font-heading text-xl font-medium text-foreground">
                No saved menus yet
              </p>
              <p className="text-sm text-muted-foreground">
                Tap the heart icon on any catering menu to save and compare
                packages for your upcoming event.
              </p>
            </div>
            <Link
              href="/packages"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              Explore Catering Menus
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visiblePackages.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              initialSaved
              onWishlistToggle={handleCardToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}
