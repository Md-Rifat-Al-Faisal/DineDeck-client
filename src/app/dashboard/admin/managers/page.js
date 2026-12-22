"use client";

import { useCallback, useEffect, useState } from "react";
import {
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
import { Label } from "@/components/ui/label";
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

  const loadManagers = useCallback(async (queryText, statusVal) => {
    try {
      const params = new URLSearchParams();
      if (queryText.trim()) params.set("search", queryText.trim());
      if (statusVal === "true" || statusVal === "false") {
        params.set("isActive", statusVal);
      }
      const qs = params.toString();
      const res = await apiGet(`/api/users/managers${qs ? `?${qs}` : ""}`, {
        auth: true,
      });
      setManagers(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      toast.error(err?.message || "Failed to load catering managers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadManagers(search, activeFilter);
    }, 250);
    return () => clearTimeout(timer);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Catering Managers
          </h2>
          <p className="text-sm text-muted-foreground">
            Onboard catering partners, inspect business profiles, and manage
            account access.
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Manager Details</DialogTitle>
            <DialogDescription>
              Business profile and platform activity summary.
            </DialogDescription>
          </DialogHeader>
          {detailsLoading ? (
            <div className="space-y-3 py-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-20 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          ) : managerDetails?.user ? (
            <div className="space-y-4 text-sm">
              <div className="flex items-start justify-between gap-3 rounded-lg border border-border/80 bg-secondary/30 p-3">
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
                <div className="rounded-lg border border-border/80 p-3">
                  <p className="text-xs text-muted-foreground">Packages</p>
                  <p className="font-serif text-xl font-semibold text-foreground">
                    {Number(managerDetails.stats?.packageCount || 0)}
                  </p>
                </div>
                <div className="rounded-lg border border-border/80 p-3">
                  <p className="text-xs text-muted-foreground">Bookings</p>
                  <p className="font-serif text-xl font-semibold text-foreground">
                    {Number(managerDetails.stats?.bookingCount || 0)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-border/80 p-3">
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
            </div>
          ) : null}
          <DialogFooter>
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
