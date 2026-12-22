"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Loader2,
  Package,
  Power,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { apiDelete, apiGet, apiPatch } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [busyId, setBusyId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadPackages = useCallback(async (queryText, statusVal) => {
    try {
      const params = new URLSearchParams();
      if (queryText.trim()) params.set("search", queryText.trim());
      if (statusVal === "true" || statusVal === "false") {
        params.set("isActive", statusVal);
      }
      const qs = params.toString();
      const res = await apiGet(`/api/packages/admin${qs ? `?${qs}` : ""}`, {
        auth: true,
      });
      setPackages(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      toast.error(err?.message || "Failed to load platform packages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPackages(search, activeFilter);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, activeFilter, loadPackages]);

  const handleToggleFeatured = async (pkg) => {
    setBusyId(pkg.id);
    try {
      await apiPatch(
        `/api/packages/${pkg.id}`,
        { isFeatured: !pkg.isFeatured },
        { auth: true }
      );
      toast.success(
        pkg.isFeatured
          ? "Package removed from featured."
          : "Package marked as featured."
      );
      await loadPackages(search, activeFilter);
    } catch (err) {
      toast.error(err?.message || "Failed to update featured state.");
    } finally {
      setBusyId("");
    }
  };

  const handleToggleActive = async (pkg) => {
    setBusyId(pkg.id);
    try {
      await apiPatch(
        `/api/packages/${pkg.id}`,
        { isActive: !pkg.isActive },
        { auth: true }
      );
      toast.success(
        `Package ${pkg.isActive ? "deactivated" : "activated"} successfully.`
      );
      await loadPackages(search, activeFilter);
    } catch (err) {
      toast.error(err?.message || "Failed to update package status.");
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await apiDelete(`/api/packages/${deleteTarget.id}`, { auth: true });
      toast.success("Package deleted successfully.");
      setDeleteTarget(null);
      await loadPackages(search, activeFilter);
    } catch (err) {
      toast.error(err?.message || "Failed to delete package.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Platform Packages Moderation
        </h2>
        <p className="text-sm text-muted-foreground">
          Feature top catering menus, toggle marketplace visibility, or remove
          non-compliant packages.
        </p>
      </div>

      <Card className="border-border/80">
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search packages by name..."
                className="pl-9"
              />
            </div>

            <Select value={activeFilter} onValueChange={setActiveFilter}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="true">Active Only</SelectItem>
                <SelectItem value="false">Inactive Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : packages.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-12 text-center">
              <Package className="mb-3 size-8 text-muted-foreground/50" />
              <p className="font-serif text-base font-medium text-foreground">
                No packages found
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                No catering packages match your current filters.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Package</TableHead>
                  <TableHead>Caterer</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Price / Person</TableHead>
                  <TableHead>Badges</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {packages.map((pkg) => {
                  const isBusy = busyId === pkg.id;
                  return (
                    <TableRow key={pkg.id}>
                      <TableCell className="font-medium text-foreground">
                        {pkg.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {pkg.manager?.businessName ||
                          pkg.manager?.name ||
                          "—"}
                      </TableCell>
                      <TableCell>
                        {pkg.category?.name || (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        ৳{Number(pkg.pricePerPerson || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge
                            variant={pkg.isActive ? "default" : "secondary"}
                            className={
                              pkg.isActive
                                ? "bg-emerald-600/15 text-emerald-700 hover:bg-emerald-600/20 dark:text-emerald-400"
                                : ""
                            }
                          >
                            {pkg.isActive ? "Active" : "Inactive"}
                          </Badge>
                          {pkg.isFeatured ? (
                            <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400">
                              Featured
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant={pkg.isFeatured ? "secondary" : "outline"}
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleToggleFeatured(pkg)}
                          >
                            <Sparkles className="size-3.5" />
                            {pkg.isFeatured ? "Unfeature" : "Feature"}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleToggleActive(pkg)}
                          >
                            <Power className="size-3.5" />
                            {pkg.isActive ? "Deactivate" : "Activate"}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(pkg)}
                          >
                            <Trash2 className="size-3.5" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Delete Package</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.name}
              </span>{" "}
              from the platform? Existing bookings preserve their snapshot.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={busyId === deleteTarget?.id}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={busyId === deleteTarget?.id}
            >
              {busyId === deleteTarget?.id ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Package"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
