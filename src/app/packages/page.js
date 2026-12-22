"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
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
import { Badge } from "@/components/ui/badge";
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

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

const PAGE_LIMIT = 9;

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
            <Skeleton className="h-9 w-full rounded-lg" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function PackagesCatalogContent() {
  const searchParams = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState(
    () => searchParams.get("search") || ""
  );
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [category, setCategory] = useState(
    () => searchParams.get("category") || ""
  );
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [packages, setPackages] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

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
      setLoading(true);
      setError("");
      setSearch(trimmed);
      setPage(1);
    }, 350);

    return () => {
      clearTimeout(timer);
    };
  }, [searchInput, search]);

  useEffect(() => {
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
        const res = await apiGet(`/api/packages?${params.toString()}`);
        if (!active) return;

        setPackages(Array.isArray(res?.data) ? res.data : []);
        setPagination(
          res?.pagination || {
            total: 0,
            page,
            limit: PAGE_LIMIT,
            totalPages: 0,
          }
        );
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err?.message || "Unable to load catering packages.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchPackages();

    return () => {
      active = false;
    };
  }, [search, category, minPrice, maxPrice, sort, page, reloadKey]);

  const handleApplySearch = useCallback(
    (e) => {
      e.preventDefault();
      const trimmed = searchInput.trim();
      setLoading(true);
      setError("");
      setSearch(trimmed);
      setPage(1);
    },
    [searchInput]
  );

  const handleCategoryChange = useCallback((value) => {
    const nextCategory = value === "all" ? "" : value;
    setLoading(true);
    setError("");
    setCategory(nextCategory);
    setPage(1);
  }, []);

  const handleMinPriceChange = useCallback((e) => {
    setLoading(true);
    setError("");
    setMinPrice(e.target.value);
    setPage(1);
  }, []);

  const handleMaxPriceChange = useCallback((e) => {
    setLoading(true);
    setError("");
    setMaxPrice(e.target.value);
    setPage(1);
  }, []);

  const handleSortChange = useCallback((value) => {
    setLoading(true);
    setError("");
    setSort(value || "newest");
    setPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setLoading(true);
    setError("");
    setSearchInput("");
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  }, []);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError("");
    setReloadKey((k) => k + 1);
  }, []);

  const selectedCategoryLabel =
    category === ""
      ? "All Categories"
      : categories.find((c) => c.slug === category)?.name || category;

  const selectedSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sort)?.label || "Newest First";

  const hasActiveFilters = Boolean(
    search || category || minPrice !== "" || maxPrice !== "" || sort !== "newest"
  );

  const totalPages = Math.max(pagination.totalPages || 0, 1);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2 border-b border-border/70 pb-6">
        <Badge variant="secondary" className="gap-1.5">
          <UtensilsCrossed className="size-3.5 text-primary" />
          Fixed-Price Catering Catalog
        </Badge>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Explore Catering Packages
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Filter verified Dhaka catering menus by occasion, per-person budget,
          and guest requirements with zero hidden fees.
        </p>
      </div>

      <Card className="mb-8 border-border/80 bg-card/80">
        <CardContent className="space-y-4 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <SlidersHorizontal className="size-4 text-primary" />
              <span>Filter &amp; Sort Packages</span>
            </div>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
              >
                <RotateCcw className="size-3.5" />
                Reset Filters
              </Button>
            ) : null}
          </div>

          <form
            onSubmit={handleApplySearch}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12"
          >
            <div className="space-y-1.5 lg:col-span-4">
              <Label htmlFor="package-search">Search Packages</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="package-search"
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="e.g. Royal Wedding, Kacchi..."
                    className="pl-8"
                  />
                </div>
                <Button type="submit" variant="secondary">
                  Apply
                </Button>
              </div>
            </div>

            <div className="space-y-1.5 lg:col-span-3">
              <Label>Category</Label>
              <Select
                value={category || "all"}
                onValueChange={handleCategoryChange}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>{selectedCategoryLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id || cat.slug} value={cat.slug}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-3">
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

            <div className="space-y-1.5 lg:col-span-2">
              <Label>Sort By</Label>
              <Select value={sort} onValueChange={handleSortChange}>
                <SelectTrigger className="w-full">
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

          {categories.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                type="button"
                size="xs"
                variant={category === "" ? "default" : "outline"}
                onClick={() => handleCategoryChange("all")}
              >
                All Categories
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.id || cat.slug}
                  type="button"
                  size="xs"
                  variant={category === cat.slug ? "default" : "outline"}
                  onClick={() => handleCategoryChange(cat.slug)}
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {loading ? (
            "Loading packages..."
          ) : (
            <>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {packages.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {pagination.total}
              </span>{" "}
              {pagination.total === 1 ? "package" : "packages"}
            </>
          )}
        </p>
        {!loading && pagination.total > 0 ? (
          <p className="text-xs font-medium text-muted-foreground">
            Page {pagination.page} of {totalPages}
          </p>
        ) : null}
      </div>

      {loading ? (
        <PackagesCatalogSkeleton />
      ) : error ? (
        <Card className="border-border/80 bg-secondary/30 p-10 text-center">
          <div className="mx-auto max-w-md space-y-3">
            <p className="font-serif text-lg font-medium text-foreground">
              Failed to load packages
            </p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button type="button" variant="outline" size="sm" onClick={handleRetry}>
              <RefreshCw className="size-4" />
              Retry
            </Button>
          </div>
        </Card>
      ) : packages.length === 0 ? (
        <Card className="border-border/80 bg-secondary/30 p-12 text-center">
          <div className="mx-auto max-w-md space-y-3">
            <UtensilsCrossed className="mx-auto size-10 text-muted-foreground/50" />
            <p className="font-serif text-xl font-medium text-foreground">
              No matching packages found
            </p>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search keywords, category selection, or
              per-person price range.
            </p>
            <Button type="button" variant="default" size="sm" onClick={handleResetFilters}>
              <RotateCcw className="size-4" />
              Reset Filters
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="mt-10 flex items-center justify-between gap-4 border-t border-border/70 pt-6">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => {
                  setLoading(true);
                  setPage((p) => Math.max(1, p - 1));
                }}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>

              <span className="text-sm font-medium text-muted-foreground">
                Page <span className="text-foreground">{pagination.page}</span> of{" "}
                <span className="text-foreground">{totalPages}</span>
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => {
                  setLoading(true);
                  setPage((p) => Math.min(totalPages, p + 1));
                }}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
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
