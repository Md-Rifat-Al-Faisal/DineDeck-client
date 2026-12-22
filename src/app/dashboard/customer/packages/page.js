"use client";

import { useEffect, useState } from "react";
import { RefreshCw, RotateCcw, Search, UtensilsCrossed } from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { PackageCard } from "@/components/packages/PackageCard";
import { Button } from "@/components/ui/button";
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
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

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
      setLoading(true);
      setError("");
      setSearch(trimmed);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, search]);

  useEffect(() => {
    let active = true;

    async function loadPackages() {
      try {
        const params = new URLSearchParams();
        params.set("limit", "12");
        if (search) params.set("search", search);
        if (category) params.set("category", category);

        const res = await apiGet(`/api/packages?${params.toString()}`);
        if (!active) return;

        const items = Array.isArray(res?.data?.items)
          ? res.data.items
          : Array.isArray(res?.data)
          ? res.data
          : [];
        setPackages(items);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err?.message || "Failed to load catering packages.");
        setPackages([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadPackages();

    return () => {
      active = false;
    };
  }, [search, category, reloadKey]);

  const handleCategoryChange = (value) => {
    setLoading(true);
    setError("");
    setCategory(value === "all" ? "" : value);
  };

  const handleReset = () => {
    setLoading(true);
    setError("");
    setSearchInput("");
    setSearch("");
    setCategory("");
  };

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((k) => k + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
          Explore Catering Packages
        </h2>
        <p className="text-sm text-muted-foreground">
          Browse curated chef-crafted packages and book your next event.
        </p>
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

          {(search || category) && (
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
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}
