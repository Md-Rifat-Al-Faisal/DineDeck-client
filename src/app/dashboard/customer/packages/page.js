"use client";

import { useEffect, useRef, useState } from "react";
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
import { UI } from "@/lib/ui-theme";

const PAGE_LIMIT = 6;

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
  const catalogTopRef = useRef(null);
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

  const selectedCategoryLabel = !category
    ? "All Categories"
    : categories.find((cat) => (cat.slug || cat.id) === category)?.name ||
      "All Categories";

  const handleCategoryChange = (value) => {
    const nextCategory = !value || value === "all" ? "" : value;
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

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    catalogTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className={UI.page.dashboard}>
      <div ref={catalogTopRef} className={UI.section.dashboardHeader}>
        <div className="flex flex-col gap-1">
          <h2 className={UI.section.dashboardTitle}>
            Explore Catering Packages
          </h2>
          <p className={UI.section.dashboardSubtitle}>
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

      <Card className={UI.card.default}>
        <CardContent className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className={UI.input.searchIcon} />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search packages by name or cuisine..."
              aria-label="Search catering packages"
              className={UI.input.withIcon}
            />
          </div>

          <div className="w-full sm:w-60">
            <Select
              value={category || "all"}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger className="h-10 w-full bg-card">
                <SelectValue>{selectedCategoryLabel}</SelectValue>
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
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className="h-10 text-terracotta hover:border-terracotta/40 hover:text-terracotta-hover"
            >
              <RotateCcw className="size-4" />
              Reset
            </Button>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <PackagesSkeleton />
      ) : error ? (
        <Card className={UI.card.error}>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <p className="text-sm font-medium text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={handleRetry}>
              <RefreshCw className="size-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      ) : packages.length === 0 ? (
        <Card className={UI.card.empty}>
          <div className="mx-auto flex max-w-md flex-col items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-sage">
              <UtensilsCrossed className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="font-heading text-lg font-medium text-foreground">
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
          </div>
        </Card>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>

          {totalPages > 1 ? (
            <nav
              aria-label="Pagination"
              className="flex flex-wrap items-center justify-between gap-4 border-t border-border/80 pt-4"
            >
              <p className="text-xs font-medium tabular-nums text-muted-foreground">
                Page <span className="text-foreground">{page}</span> of{" "}
                <span className="text-foreground">{totalPages}</span>
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {page > 1 ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(Math.max(1, page - 1))}
                  >
                    <ChevronLeft className="size-4" />
                    Previous
                  </Button>
                ) : null}

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (pageNum) => {
                    const isActive = pageNum === page;
                    return (
                      <Button
                        key={pageNum}
                        type="button"
                        variant={isActive ? "default" : "outline"}
                        size="sm"
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => handlePageChange(pageNum)}
                        className={
                          isActive
                            ? "min-w-9 bg-[#183D32] text-[#F9F6F0] hover:bg-[#183D32]/90"
                            : "min-w-9"
                        }
                      >
                        {pageNum}
                      </Button>
                    );
                  }
                )}

                {page < totalPages ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handlePageChange(Math.min(totalPages, page + 1))
                    }
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </Button>
                ) : null}
              </div>
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}
