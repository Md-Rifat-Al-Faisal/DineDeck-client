"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Eye,
  Loader2,
  Power,
  RotateCcw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api-client";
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
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";

const PROMOTE_ROLES = [
  {
    value: "manager",
    label: "Catering Manager",
    description:
      "Can manage a catering business profile, publish fixed-price packages, and execute bookings.",
  },
  {
    value: "admin",
    label: "Platform Administrator",
    description:
      "Grants full platform oversight across users, categories, packages, bookings, and transactions.",
  },
];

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

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState("");

  const [roleTarget, setRoleTarget] = useState(null);
  const [selectedRole, setSelectedRole] = useState("manager");

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [customerDetails, setCustomerDetails] = useState(null);

  const requestSeqRef = useRef(0);

  const loadCustomers = useCallback(async (queryText, signal) => {
    const reqId = ++requestSeqRef.current;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (queryText.trim()) params.set("search", queryText.trim());
      const qs = params.toString();
      const res = await apiGet(`/api/users/customers${qs ? `?${qs}` : ""}`, {
        auth: true,
        signal,
      });
      if (reqId !== requestSeqRef.current) return;
      setCustomers(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      if (err?.name === "AbortError" || reqId !== requestSeqRef.current) return;
      toast.error(err?.message || "Failed to load customers.");
    } finally {
      if (reqId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadCustomers(search, controller.signal);
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, loadCustomers]);

  const openRoleDialog = (customer) => {
    setSelectedRole("manager");
    setRoleTarget(customer);
  };

  const handleUpdateRole = async () => {
    if (!roleTarget) return;
    setBusyId(roleTarget.id);
    try {
      await apiPatch(
        `/api/users/${roleTarget.id}/role`,
        { role: selectedRole },
        { auth: true }
      );
      const roleLabel =
        selectedRole === "admin" ? "Administrator" : "Catering Manager";
      toast.success(`${roleTarget.name} assigned to ${roleLabel}.`);
      setRoleTarget(null);
      await loadCustomers(search);
    } catch (err) {
      toast.error(err?.message || "Failed to update user role.");
    } finally {
      setBusyId("");
    }
  };

  const handleOpenDetails = async (customerId) => {
    setDetailsOpen(true);
    setDetailsLoading(true);
    setCustomerDetails(null);
    try {
      const res = await apiGet(`/api/users/${customerId}`, { auth: true });
      setCustomerDetails(res?.data || null);
    } catch (err) {
      toast.error(err?.message || "Failed to load customer details.");
      setDetailsOpen(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleToggleStatus = async (customer) => {
    setBusyId(customer.id);
    try {
      await apiPatch(
        `/api/users/${customer.id}/status`,
        { isActive: !customer.isActive },
        { auth: true }
      );
      toast.success(
        `Customer ${customer.isActive ? "deactivated" : "activated"} successfully.`
      );
      await loadCustomers(search);
    } catch (err) {
      toast.error(err?.message || "Failed to update customer status.");
    } finally {
      setBusyId("");
    }
  };

  const chosenRoleMeta =
    PROMOTE_ROLES.find((r) => r.value === selectedRole) || PROMOTE_ROLES[0];

  return (
    <div className={UI.page.dashboard}>
      <div className="space-y-1">
        <h2 className={UI.section.dashboardTitle}>
          Customers &amp; Role Management
        </h2>
        <p className={UI.section.dashboardSubtitle}>
          Inspect registered customer profiles, control account access, and
          assign Catering Manager or Administrator roles.
        </p>
      </div>

      <Card className={UI.card.default}>
        <CardContent className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className={UI.input.searchIcon} />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers by name or email..."
              className={UI.input.withIcon}
            />
          </div>
          {search.trim() ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10 w-fit text-terracotta hover:border-terracotta/40 hover:text-terracotta-hover"
              onClick={() => setSearch("")}
            >
              <RotateCcw className="size-3.5" />
              Clear Search
            </Button>
          ) : null}
        </CardContent>
      </Card>

      {loading ? (
        <Card className={UI.card.default}>
          <CardContent className="space-y-3 pt-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className="h-12 w-full rounded-lg" />
            ))}
          </CardContent>
        </Card>
      ) : customers.length === 0 ? (
        <Card className={UI.card.empty}>
          <div className="mx-auto max-w-md space-y-2">
            <Users className="mx-auto size-10 text-sage/70" />
            <h3 className="font-heading text-lg font-medium text-foreground">
              No customers found
            </h3>
            <p className="text-sm text-muted-foreground">
              No customer accounts match your current search filter.
            </p>
          </div>
        </Card>
      ) : (
        <Card className={UI.table.card}>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="pr-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((cust) => {
                  const isBusy = busyId === cust.id;
                  return (
                    <TableRow key={cust.id}>
                      <TableCell className="pl-4 font-medium text-foreground">
                        {cust.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {cust.email}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {cust.phone || "—"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            cust.isActive ? UI.badge.active : UI.badge.inactive
                          }
                        >
                          {cust.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(cust.createdAt)}
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDetails(cust.id)}
                          >
                            <Eye className="size-3.5" />
                            View Info
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => openRoleDialog(cust)}
                          >
                            <ShieldCheck className="size-3.5 text-gold" />
                            Change Role
                          </Button>
                          <Button
                            type="button"
                            variant={cust.isActive ? "outline" : "default"}
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(cust)}
                          >
                            <Power className="size-3.5" />
                            {cust.isActive ? "Deactivate" : "Activate"}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog
        open={Boolean(roleTarget)}
        onOpenChange={(open) => {
          if (!open) setRoleTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg text-forest">
              Change User Role
            </DialogTitle>
            <DialogDescription>
              Assign a privileged role to{" "}
              <span className="font-medium text-foreground">
                {roleTarget?.name}
              </span>{" "}
              ({roleTarget?.email}).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <Label>Target Role</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="h-10 w-full bg-card">
                  <SelectValue>{chosenRoleMeta.label}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {PROMOTE_ROLES.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="rounded-xl border border-gold/30 bg-secondary/45 p-3 text-xs leading-relaxed text-muted-foreground">
              {chosenRoleMeta.description}
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRoleTarget(null)}
              disabled={busyId === roleTarget?.id}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={selectedRole === "admin" ? "destructive" : "default"}
              onClick={handleUpdateRole}
              disabled={busyId === roleTarget?.id}
            >
              {busyId === roleTarget?.id ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Updating...
                </>
              ) : (
                `Confirm ${chosenRoleMeta.label}`
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg text-forest">
              Customer Profile
            </DialogTitle>
            <DialogDescription>
              Registered account details and booking activity summary
            </DialogDescription>
          </DialogHeader>

          {detailsLoading ? (
            <div className="space-y-3 py-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-24 w-full rounded-lg" />
            </div>
          ) : customerDetails?.user ? (
            <div className="min-w-0 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-gold/30 bg-secondary/45 p-3.5">
                <div className="min-w-0">
                  <p className="truncate font-heading text-base font-semibold text-foreground">
                    {customerDetails.user.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {customerDetails.user.email}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={getStatusBadgeClass(
                    customerDetails.user.isActive ? "active" : "inactive"
                  )}
                >
                  {customerDetails.user.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>

              <div className="space-y-2 rounded-xl border border-border/80 bg-card p-3.5">
                <p>
                  <span className="font-medium text-foreground">Role:</span>{" "}
                  <span className="capitalize text-muted-foreground">
                    {customerDetails.user.role}
                  </span>
                </p>
                <p>
                  <span className="font-medium text-foreground">Phone:</span>{" "}
                  <span className="text-muted-foreground">
                    {customerDetails.user.phone || "—"}
                  </span>
                </p>
                <p className="break-words">
                  <span className="font-medium text-foreground">Address:</span>{" "}
                  <span className="text-muted-foreground">
                    {customerDetails.user.address || "—"}
                  </span>
                </p>
                <p>
                  <span className="font-medium text-foreground">Joined:</span>{" "}
                  <span className="text-muted-foreground">
                    {formatDate(customerDetails.user.createdAt)}
                  </span>
                </p>
                {customerDetails.stats?.bookingCount !== undefined ? (
                  <p>
                    <span className="font-medium text-foreground">
                      Total Bookings Placed:
                    </span>{" "}
                    <span className="font-semibold tabular-nums text-forest">
                      {Number(customerDetails.stats.bookingCount)}
                    </span>
                  </p>
                ) : null}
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
