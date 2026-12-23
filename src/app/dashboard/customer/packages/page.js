"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  RotateCcw,
  Search,
  UtensilsCrossed,
} from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { PackageCard } from "@/components/packages/PackageCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const PAGE_LIMIT = 9;

function PackagesSkeleton() {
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

export default function CustomerExplorePackagesPage() {
  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [resultState, setResultState] = useState({
    key: "",
    packages: [],
    totalPages: 1,
    totalCount: 0,
    error: "",
  });

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const res = await apiGet("/api/categories");
        if (active) {
          setCategories(Array.isArray(res?.data) ? res.data : []);
        }
      } catch {
        if (active) {
          setCategories([]);
        }
      }
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) {
      return;
    }

    const timer = setTimeout(() => {
      setSearch(trimmed);
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, search]);

  const queryKey = `${search}|${category}|${page}|${reloadKey}`;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadPackages() {
      try {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(PAGE_LIMIT));
        if (search) params.set("search", search);
        if (category) params.set("category", category);

        const res = await apiGet(`/api/packages?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!active) return;

        const items = Array.isArray(res?.data?.items)
          ? res.data.items
          : Array.isArray(res?.data)
            ? res.data
            : [];
        const pagination = res?.pagination || res?.data?.pagination || {};
        setResultState({
          key: queryKey,
          packages: items,
          totalPages: Math.max(1, Number(pagination.totalPages || 1)),
          totalCount: Number(pagination.total ?? items.length),
          error: "",
        });
      } catch (err) {
        if (!active || err?.name === "AbortError") return;
        setResultState({
          key: queryKey,
          packages: [],
          totalPages: 1,
          totalCount: 0,
          error: err?.message || "Failed to load catering packages.",
        });
      }
    }

    loadPackages();

    return () => {
      active = false;
      controller.abort();
    };
  }, [queryKey, search, category, page]);

  const loading = resultState.key !== queryKey;
  const packages = resultState.packages;
  const totalPages = resultState.totalPages;
  const totalCount = resultState.totalCount;
  const error = resultState.key === queryKey ? resultState.error : "";

  const handleCategoryChange = (value) => {
    const nextCategory = value === "all" ? "" : value;
    if (nextCategory === category && page === 1) {
      return;
    }
    setCategory(nextCategory);
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    if (!search && !category && page === 1) {
      return;
    }
    setSearch("");
    setCategory("");
    setPage(1);
  };

  const handleRetry = () => {
    setReloadKey((k) => k + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
            Explore Catering Packages
          </h2>
          <p className="text-sm text-muted-foreground">
            Browse curated chef-crafted packages ({totalCount} available) or open
            the full catalog with advanced price filters.
          </p>
        </div>
        <Link
          href="/packages"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Full Public Catalog
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>

      <Card className="border-border/80">
        <CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search packages by name or cuisine..."
              aria-label="Search catering packages"
              className="pl-9"
            />
          </div>

          <div className="w-full sm:w-56">
            <Select
              value={category || "all"}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.slug || cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {(search || category || searchInput) && (
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="size-4" />
              Reset
            </Button>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <PackagesSkeleton />
      ) : error ? (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <p className="text-sm font-medium text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={handleRetry}>
              <RefreshCw className="size-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      ) : packages.length === 0 ? (
        <Card className="border-border/80">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <UtensilsCrossed className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="font-medium text-foreground">
                No matching packages found
              </p>
              <p className="text-sm text-muted-foreground">
                Try adjusting your search or category filter.
              </p>
            </div>
            {(search || category) && (
              <Button variant="outline" size="sm" onClick={handleReset}>
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-border/70 pt-4">
              <p className="text-xs text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
