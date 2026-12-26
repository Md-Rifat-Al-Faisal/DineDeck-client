"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  UtensilsCrossed,
} from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { PackageCard } from "@/components/packages/PackageCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { UI } from "@/lib/ui-theme";
import { cn } from "cn";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

const PAGE_LIMIT = 6;

function PackagesCatalogSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <Card key={idx} className="overflow-hidden pt-0">
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <CardContent className="space-y-3 pt-4">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function PackagesCatalogContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const catalogTopRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState(
    () => searchParams.get("search") || ""
  );
  const [search, setSearch] = useState(() =>
    (searchParams.get("search") || "").trim()
  );
  const [category, setCategory] = useState(
    () => searchParams.get("category") || ""
  );
  const [minPrice, setMinPrice] = useState(
    () => searchParams.get("minPrice") || ""
  );
  const [maxPrice, setMaxPrice] = useState(
    () => searchParams.get("maxPrice") || ""
  );
  const [sort, setSort] = useState(() => {
    const initialSort = searchParams.get("sort");
    return SORT_OPTIONS.some((o) => o.value === initialSort)
      ? initialSort
      : "newest";
  });
  const [page, setPage] = useState(() => {
    const parsed = Number.parseInt(searchParams.get("page") || "1", 10);
    return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
  });
  const [reloadKey, setReloadKey] = useState(0);
  const [catalogState, setCatalogState] = useState({
    key: "",
    packages: [],
    pagination: {
      total: 0,
      page: 1,
      limit: PAGE_LIMIT,
      totalPages: 0,
    },
    error: "",
  });

  useEffect(() => {
    let active = true;

    async function fetchCategories() {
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

    fetchCategories();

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

    return () => {
      clearTimeout(timer);
    };
  }, [searchInput, search]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (minPrice !== "") params.set("minPrice", minPrice);
    if (maxPrice !== "") params.set("maxPrice", maxPrice);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));

    const nextQs = params.toString();
    const currentQs = searchParams.toString();
    if (nextQs !== currentQs) {
      router.replace(nextQs ? `${pathname}?${nextQs}` : pathname, {
        scroll: false,
      });
    }
  }, [search, category, minPrice, maxPrice, sort, page, pathname, router, searchParams]);

  const invalidPriceRange =
    minPrice !== "" &&
    maxPrice !== "" &&
    Number.isFinite(Number(minPrice)) &&
    Number.isFinite(Number(maxPrice)) &&
    Number(minPrice) > Number(maxPrice);

  const queryKey = `${search}|${category}|${minPrice}|${maxPrice}|${sort}|${page}|${reloadKey}`;

  useEffect(() => {
    if (invalidPriceRange) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function fetchPackages() {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (category) params.set("category", category);
      if (minPrice !== "") params.set("minPrice", minPrice);
      if (maxPrice !== "") params.set("maxPrice", maxPrice);
      if (sort) params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", String(PAGE_LIMIT));

      try {
        const res = await apiGet(`/api/packages?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!active) return;

        setCatalogState({
          key: queryKey,
          packages: Array.isArray(res?.data) ? res.data : [],
          pagination: res?.pagination || {
            total: 0,
            page,
            limit: PAGE_LIMIT,
            totalPages: 0,
          },
          error: "",
        });
      } catch (err) {
        if (!active || err?.name === "AbortError") return;
        setCatalogState((prev) => ({
          key: queryKey,
          packages: [],
          pagination: prev.pagination,
          error: err?.message || "Unable to load catering packages.",
        }));
      }
    }

    fetchPackages();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    queryKey,
    search,
    category,
    minPrice,
    maxPrice,
    sort,
    page,
    invalidPriceRange,
  ]);

  const loading = !invalidPriceRange && catalogState.key !== queryKey;
  const packages = invalidPriceRange ? [] : catalogState.packages;
  const pagination = invalidPriceRange
    ? { total: 0, page: 1, limit: PAGE_LIMIT, totalPages: 0 }
    : catalogState.pagination;
  const error = invalidPriceRange
    ? "Minimum price cannot be greater than maximum price."
    : catalogState.key === queryKey
      ? catalogState.error
      : "";

  const handleApplySearch = useCallback(
    (e) => {
      e.preventDefault();
      const trimmed = searchInput.trim();
      if (trimmed === search && page === 1) {
        setReloadKey((k) => k + 1);
        return;
      }
      setSearch(trimmed);
      setPage(1);
    },
    [searchInput, search, page]
  );

  const handleCategoryChange = useCallback(
    (value) => {
      const nextCategory = value === "all" ? "" : value;
      if (nextCategory === category && page === 1) {
        return;
      }
      setCategory(nextCategory);
      setPage(1);
    },
    [category, page]
  );

  const handleMinPriceChange = useCallback(
    (e) => {
      const nextVal = e.target.value;
      if (nextVal === minPrice && page === 1) {
        return;
      }
      setMinPrice(nextVal);
      setPage(1);
    },
    [minPrice, page]
  );

  const handleMaxPriceChange = useCallback(
    (e) => {
      const nextVal = e.target.value;
      if (nextVal === maxPrice && page === 1) {
        return;
      }
      setMaxPrice(nextVal);
      setPage(1);
    },
    [maxPrice, page]
  );

  const handleSortChange = useCallback(
    (value) => {
      const nextSort = value || "newest";
      if (nextSort === sort && page === 1) {
        return;
      }
      setSort(nextSort);
      setPage(1);
    },
    [sort, page]
  );

  const handleResetFilters = useCallback(() => {
    setSearchInput("");
    const alreadyDefault =
      search === "" &&
      category === "" &&
      minPrice === "" &&
      maxPrice === "" &&
      sort === "newest" &&
      page === 1;

    if (alreadyDefault) {
      if (error) {
        setReloadKey((k) => k + 1);
      }
      return;
    }

    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  }, [search, category, minPrice, maxPrice, sort, page, error]);

  const handleRetry = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  const handlePageChange = useCallback((nextPage) => {
    setPage(nextPage);
    catalogTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const selectedSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sort)?.label || "Newest First";

  const hasActiveFilters = Boolean(
    searchInput.trim() ||
      search ||
      category ||
      minPrice !== "" ||
      maxPrice !== "" ||
      sort !== "newest"
  );

  const totalPages = Math.max(pagination.totalPages || 0, 1);

  return (
    <div>
      <section className="border-b border-gold/25 bg-forest text-forest-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="max-w-2xl space-y-3"
          >
            <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              <span className="h-px w-6 bg-gold" aria-hidden="true" />
              Catering Menus
            </p>
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-forest-foreground sm:text-4xl lg:text-5xl">
              Find the right menu for your event
            </h1>
            <p className="text-sm leading-relaxed text-forest-foreground/80 sm:text-base">
              Pick an occasion, set your per-person budget, and find a menu that
              fits your guest count with clear upfront pricing.
            </p>
          </motion.div>
        </div>
      </section>

      <div className={UI.page.container}>
        <Card className={UI.card.filter}>
          <CardContent className="space-y-5 pt-5">
            {categories.length > 0 ? (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => handleCategoryChange("all")}
                  className={cn(
                    "relative inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-xs font-medium transition-colors sm:text-sm",
                    category === ""
                      ? "border-forest text-forest-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-gold/60 hover:text-forest"
                  )}
                >
                  {category === "" ? (
                    <motion.span
                      layoutId="catalog-category-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      className="absolute inset-0 rounded-full bg-forest shadow-xs"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="relative z-10">All Occasions</span>
                </button>
                {categories.map((cat) => {
                  const active = category === cat.slug;
                  return (
                    <button
                      key={cat.id || cat.slug}
                      type="button"
                      onClick={() => handleCategoryChange(cat.slug)}
                      className={cn(
                        "relative inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-xs font-medium transition-colors sm:text-sm",
                        active
                          ? "border-forest text-forest-foreground"
                          : "border-border bg-background text-muted-foreground hover:border-gold/60 hover:text-forest"
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="catalog-category-pill"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 380, damping: 32 }
                          }
                          className="absolute inset-0 rounded-full bg-forest shadow-xs"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="relative z-10">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                <SlidersHorizontal className="size-3.5 text-gold" />
                <span>Filter menus</span>
              </div>
              {hasActiveFilters ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="text-terracotta hover:text-terracotta-hover"
                >
                  <RotateCcw className="size-3.5" />
                  Clear
                </Button>
              ) : null}
            </div>

            <form
              onSubmit={handleApplySearch}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12"
            >
              <div className="space-y-1.5 sm:col-span-2 lg:col-span-5">
                <Label htmlFor="package-search">Search menus</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="package-search"
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Search biryani, wedding, lunch..."
                      className="pl-9"
                    />
                  </div>
                  <Button type="submit" variant="default">
                    Search
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:col-span-1 lg:col-span-4">
                <div className="space-y-1.5">
                  <Label htmlFor="min-price">Min Price (৳)</Label>
                  <Input
                    id="min-price"
                    type="number"
                    min={0}
                    value={minPrice}
                    onChange={handleMinPriceChange}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="max-price">Max Price (৳)</Label>
                  <Input
                    id="max-price"
                    type="number"
                    min={0}
                    value={maxPrice}
                    onChange={handleMaxPriceChange}
                    placeholder="5000"
                  />
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-1 lg:col-span-3">
                <Label htmlFor="package-sort">Sort By</Label>
                <Select value={sort} onValueChange={handleSortChange}>
                  <SelectTrigger id="package-sort" className="h-10 w-full bg-card">
                    <SelectValue>{selectedSortLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </form>

            {invalidPriceRange ? (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
              >
                <AlertCircle className="size-4 shrink-0" />
                <span>
                  Minimum price (৳{minPrice}) cannot be greater than maximum
                  price (৳{maxPrice}).
                </span>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div
          ref={catalogTopRef}
          className="mb-6 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-sm text-muted-foreground">
            {loading ? (
              "Loading menus..."
            ) : (
              <>
                Showing{" "}
                <span className="font-semibold tabular-nums text-foreground">
                  {packages.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold tabular-nums text-foreground">
                  {pagination.total}
                </span>{" "}
                {pagination.total === 1 ? "menu" : "menus"}
              </>
            )}
          </p>
          {!loading && pagination.total > 0 ? (
            <p className="text-xs font-medium tabular-nums text-muted-foreground">
              Page {pagination.page} of {totalPages}
            </p>
          ) : null}
        </div>

        {loading ? (
          <PackagesCatalogSkeleton />
        ) : error ? (
          <Card className={UI.card.empty}>
            <div className="mx-auto max-w-md space-y-3">
              <p className="font-heading text-lg font-medium text-foreground">
                Couldn&apos;t load menus
              </p>
              <p className="text-sm text-muted-foreground">{error}</p>
              {invalidPriceRange ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetFilters}
                >
                  <RotateCcw className="size-4" />
                  Clear
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRetry}
                >
                  <RefreshCw className="size-4" />
                  Try again
                </Button>
              )}
            </div>
          </Card>
        ) : packages.length === 0 ? (
          <Card className={`${UI.card.empty} p-12`}>
            <div className="mx-auto max-w-md space-y-3">
              <UtensilsCrossed className="mx-auto size-10 text-muted-foreground/50" />
              <p className="font-heading text-xl font-medium text-foreground">
                No menus match your filters
              </p>
              <p className="text-sm text-muted-foreground">
                Try a different search, category, or price range.
              </p>
              {hasActiveFilters ? (
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={handleResetFilters}
                >
                  <RotateCcw className="size-4" />
                  Clear
                </Button>
              ) : null}
            </div>
          </Card>
        ) : (
          <>
            <motion.div
              key={queryKey}
              initial={shouldReduceMotion ? false : "hidden"}
              animate="show"
              variants={{
                hidden: {},
                show: {
                  transition: {
                    staggerChildren: shouldReduceMotion ? 0 : 0.05,
                  },
                },
              }}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {packages.map((pkg) => (
                <motion.div
                  key={pkg.id}
                  variants={{
                    hidden: { opacity: 0, y: 14 },
                    show: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.35, ease: "easeOut" },
                    },
                  }}
                >
                  <PackageCard pkg={pkg} />
                </motion.div>
              ))}
            </motion.div>

            {totalPages > 1 ? (
              <nav
                aria-label="Pagination"
                className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border/80 pt-6"
              >
                <span className="text-sm font-medium tabular-nums text-muted-foreground">
                  Page <span className="text-foreground">{pagination.page}</span>{" "}
                  of <span className="text-foreground">{totalPages}</span>
                </span>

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
    </div>
  );
}

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <div className={UI.page.container}>
          <div className="mb-8 space-y-3">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-10 w-80" />
            <Skeleton className="h-5 w-full max-w-xl" />
          </div>
          <PackagesCatalogSkeleton />
        </div>
      }
    >
      <PackagesCatalogContent />
    </Suspense>
  );
}
