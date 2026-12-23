"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Briefcase,
  Eye,
  Loader2,
  Plus,
  Power,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

const EMPTY_MANAGER_FORM = {
  name: "",
  email: "",
  password: "",
  businessName: "",
  phone: "",
  address: "",
  businessDescription: "",
};

function formatDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminManagersPage() {
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_MANAGER_FORM);
  const [creating, setCreating] = useState(false);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [managerDetails, setManagerDetails] = useState(null);

  const [busyId, setBusyId] = useState("");
  const requestSeqRef = useRef(0);

  const loadManagers = useCallback(async (queryText, statusVal, signal) => {
    const reqId = ++requestSeqRef.current;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (queryText.trim()) params.set("search", queryText.trim());
      if (statusVal === "true" || statusVal === "false") {
        params.set("isActive", statusVal);
      }
      const qs = params.toString();
      const res = await apiGet(`/api/users/managers${qs ? `?${qs}` : ""}`, {
        auth: true,
        signal,
      });
      if (reqId !== requestSeqRef.current) return;
      setManagers(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      if (err?.name === "AbortError" || reqId !== requestSeqRef.current) return;
      toast.error(err?.message || "Failed to load catering managers.");
    } finally {
      if (reqId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadManagers(search, activeFilter, controller.signal);
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, activeFilter, loadManagers]);

  const handleCreateManager = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || form.password.length < 8) {
      toast.error(
        "Name, valid email, and a password of at least 8 characters are required."
      );
      return;
    }

    setCreating(true);
    try {
      await apiPost(
        "/api/users/managers",
        {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          businessName: form.businessName.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          businessDescription: form.businessDescription.trim(),
        },
        { auth: true }
      );
      toast.success("Catering manager created successfully.");
      setCreateOpen(false);
      setForm(EMPTY_MANAGER_FORM);
      await loadManagers(search, activeFilter);
    } catch (err) {
      toast.error(err?.message || "Failed to create catering manager.");
    } finally {
      setCreating(false);
    }
  };

  const handleOpenDetails = async (managerId) => {
    setDetailsOpen(true);
    setDetailsLoading(true);
    setManagerDetails(null);
    try {
      const res = await apiGet(`/api/users/${managerId}`, { auth: true });
      setManagerDetails(res?.data || null);
    } catch (err) {
      toast.error(err?.message || "Failed to load manager details.");
      setDetailsOpen(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleToggleStatus = async (manager) => {
    setBusyId(manager.id);
    try {
      await apiPatch(
        `/api/users/${manager.id}/status`,
        { isActive: !manager.isActive },
        { auth: true }
      );
      toast.success(
        `Manager ${manager.isActive ? "deactivated" : "activated"} successfully.`
      );
      await loadManagers(search, activeFilter);
    } catch (err) {
      toast.error(err?.message || "Failed to update manager status.");
    } finally {
      setBusyId("");
    }
  };

  const detailPackages = Array.isArray(managerDetails?.packages)
    ? managerDetails.packages
    : [];
  const detailBookings = Array.isArray(managerDetails?.bookings)
    ? managerDetails.bookings
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Catering Managers
          </h2>
          <p className="text-sm text-muted-foreground">
            Onboard catering partners, inspect their packages and bookings, and
            manage account access.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" />
          Add Catering Manager
        </Button>
      </div>

      <Card className="border-border/80">
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, or business..."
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
          ) : managers.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-12 text-center">
              <Briefcase className="mb-3 size-8 text-muted-foreground/50" />
              <p className="font-serif text-base font-medium text-foreground">
                No catering managers found
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try adjusting your search or add a new catering partner.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Manager</TableHead>
                  <TableHead>Business Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {managers.map((mgr) => {
                  const isBusy = busyId === mgr.id;
                  return (
                    <TableRow key={mgr.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">
                          {mgr.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {mgr.email}
                        </div>
                      </TableCell>
                      <TableCell>
                        {mgr.businessName || (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {mgr.phone || (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={mgr.isActive ? "default" : "secondary"}
                          className={
                            mgr.isActive
                              ? "bg-emerald-600/15 text-emerald-700 hover:bg-emerald-600/20 dark:text-emerald-400"
                              : ""
                          }
                        >
                          {mgr.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDetails(mgr.id)}
                          >
                            <Eye className="size-3.5" />
                            View Details
                          </Button>
                          <Button
                            variant={mgr.isActive ? "outline" : "default"}
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(mgr)}
                          >
                            <Power className="size-3.5" />
                            {mgr.isActive ? "Deactivate" : "Activate"}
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

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif">
              Add Catering Manager
            </DialogTitle>
            <DialogDescription>
              Provision a verified catering manager account with business
              details.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateManager} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="mgr-create-name">Full Name</Label>
                <Input
                  id="mgr-create-name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Manager name"
                  required
                  disabled={creating}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mgr-create-email">Email Address</Label>
                <Input
                  id="mgr-create-email"
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="partner@dinedeck.com"
                  required
                  disabled={creating}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="mgr-create-password">
                  Password (min 8 chars)
                </Label>
                <Input
                  id="mgr-create-password"
                  type="password"
                  minLength={8}
                  value={form.password}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, password: e.target.value }))
                  }
                  placeholder="••••••••"
                  required
                  disabled={creating}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mgr-create-biz">Business Name</Label>
                <Input
                  id="mgr-create-biz"
                  value={form.businessName}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      businessName: e.target.value,
                    }))
                  }
                  placeholder="e.g. Royal Feast Catering"
                  disabled={creating}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="mgr-create-phone">Phone</Label>
                <Input
                  id="mgr-create-phone"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="+880 1700-000000"
                  disabled={creating}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mgr-create-addr">Address</Label>
                <Input
                  id="mgr-create-addr"
                  value={form.address}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, address: e.target.value }))
                  }
                  placeholder="Banani, Dhaka"
                  disabled={creating}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mgr-create-desc">Business Description</Label>
              <Textarea
                id="mgr-create-desc"
                rows={3}
                value={form.businessDescription}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    businessDescription: e.target.value,
                  }))
                }
                placeholder="Specialties, kitchen capacity, and service coverage..."
                disabled={creating}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                disabled={creating}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={creating}>
                {creating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Manager"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif">
              Manager Profile &amp; Activity
            </DialogTitle>
            <DialogDescription>
              Business profile, published packages, and recent booking records.
            </DialogDescription>
          </DialogHeader>

          {detailsLoading ? (
            <div className="space-y-3 py-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-32 w-full rounded-lg" />
            </div>
          ) : managerDetails?.user ? (
            <div className="space-y-4 text-sm">
              <div className="flex items-start justify-between gap-3 rounded-xl border border-border/80 bg-secondary/30 p-3.5">
                <div>
                  <p className="font-serif text-base font-semibold text-foreground">
                    {managerDetails.user.businessName ||
                      managerDetails.user.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {managerDetails.user.name} · {managerDetails.user.email}
                  </p>
                </div>
                <Badge
                  variant={
                    managerDetails.user.isActive ? "default" : "secondary"
                  }
                >
                  {managerDetails.user.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border/80 p-3">
                  <p className="text-xs text-muted-foreground">
                    Published Packages
                  </p>
                  <p className="font-serif text-xl font-semibold text-foreground">
                    {Number(
                      managerDetails.stats?.packageCount ??
                        detailPackages.length
                    )}
                  </p>
                </div>
                <div className="rounded-xl border border-border/80 p-3">
                  <p className="text-xs text-muted-foreground">
                    Total Bookings
                  </p>
                  <p className="font-serif text-xl font-semibold text-foreground">
                    {Number(
                      managerDetails.stats?.bookingCount ??
                        detailBookings.length
                    )}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 rounded-xl border border-border/80 p-3.5 text-xs">
                <p>
                  <span className="font-medium text-foreground">Phone:</span>{" "}
                  <span className="text-muted-foreground">
                    {managerDetails.user.phone || "—"}
                  </span>
                </p>
                <p>
                  <span className="font-medium text-foreground">Address:</span>{" "}
                  <span className="text-muted-foreground">
                    {managerDetails.user.address || "—"}
                  </span>
                </p>
                <p>
                  <span className="font-medium text-foreground">
                    Description:
                  </span>{" "}
                  <span className="text-muted-foreground">
                    {managerDetails.user.businessDescription || "—"}
                  </span>
                </p>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-sm font-semibold text-foreground">
                    Owned Packages ({detailPackages.length})
                  </h4>
                  <Link
                    href="/dashboard/admin/packages"
                    onClick={() => setDetailsOpen(false)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    All Packages
                    <ArrowUpRight className="size-3" />
                  </Link>
                </div>

                {detailPackages.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border/70 p-3 text-xs text-muted-foreground">
                    This manager has not published any packages yet.
                  </p>
                ) : (
                  <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                    {detailPackages.map((pkg) => (
                      <div
                        key={pkg.id || String(pkg._id)}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-card px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {pkg.name}
                          </p>
                          <p className="text-muted-foreground">
                            ৳{Number(pkg.pricePerPerson || 0).toLocaleString()}
                            /person · Min {pkg.minGuests || 1} guests
                          </p>
                        </div>
                        <Badge
                          variant={
                            pkg.isActive !== false ? "default" : "secondary"
                          }
                        >
                          {pkg.isActive !== false ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-sm font-semibold text-foreground">
                    Bookings ({detailBookings.length})
                  </h4>
                  <Link
                    href={`/dashboard/admin/bookings?managerId=${encodeURIComponent(
                      managerDetails.user.id
                    )}`}
                    onClick={() => setDetailsOpen(false)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Filter in Bookings Monitor
                    <ArrowUpRight className="size-3" />
                  </Link>
                </div>

                {detailBookings.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border/70 p-3 text-xs text-muted-foreground">
                    No bookings recorded for this manager yet.
                  </p>
                ) : (
                  <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                    {detailBookings.slice(0, 8).map((b) => {
                      const totalVal = b.totalAmount ?? b.totalPrice ?? 0;
                      const pkgLabel =
                        b.packageNameSnapshot || b.packageName || "Package";
                      return (
                        <div
                          key={b.id || String(b._id)}
                          className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-card px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">
                              {pkgLabel}
                            </p>
                            <p className="text-muted-foreground">
                              {formatDate(b.eventDate)} · {b.guestCount || 0}{" "}
                              guests · ৳{Number(totalVal).toLocaleString()}
                            </p>
                          </div>
                          <Badge variant="outline" className="capitalize">
                            {String(b.status || "pending").replace("_", " ")}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : null}

          <DialogFooter className="flex-wrap gap-2">
            {managerDetails?.user?.id ? (
              <Link
                href={`/dashboard/admin/bookings?managerId=${encodeURIComponent(
                  managerDetails.user.id
                )}`}
                onClick={() => setDetailsOpen(false)}
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                Open Filtered Bookings
              </Link>
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={() => setDetailsOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
