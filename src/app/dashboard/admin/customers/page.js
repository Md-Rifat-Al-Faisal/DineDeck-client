"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Power, Search, ShieldCheck, Users } from "lucide-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
  const [promoteTarget, setPromoteTarget] = useState(null);

  const loadCustomers = useCallback(async (queryText) => {
    try {
      const params = new URLSearchParams();
      if (queryText.trim()) params.set("search", queryText.trim());
      const qs = params.toString();
      const res = await apiGet(`/api/users/customers${qs ? `?${qs}` : ""}`, {
        auth: true,
      });
      setCustomers(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      toast.error(err?.message || "Failed to load customers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCustomers(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, loadCustomers]);

  const handlePromote = async () => {
    if (!promoteTarget) return;
    setBusyId(promoteTarget.id);
    try {
      await apiPatch(
        `/api/users/${promoteTarget.id}/role`,
        { role: "manager" },
        { auth: true }
      );
      toast.success(`${promoteTarget.name} promoted to Catering Manager.`);
      setPromoteTarget(null);
      await loadCustomers(search);
    } catch (err) {
      toast.error(err?.message || "Failed to promote customer.");
    } finally {
      setBusyId("");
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

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Customers & Role Promotion
        </h2>
        <p className="text-sm text-muted-foreground">
          Manage registered customer accounts, control access, and promote
          eligible users to catering managers.
        </p>
      </div>

      <Card className="border-border/80">
        <CardContent className="space-y-4 pt-6">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers by name or email..."
              className="pl-9"
            />
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : customers.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-12 text-center">
              <Users className="mb-3 size-8 text-muted-foreground/50" />
              <p className="font-serif text-base font-medium text-foreground">
                No customers found
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                No customer accounts match your current search filter.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((cust) => {
                  const isBusy = busyId === cust.id;
                  return (
                    <TableRow key={cust.id}>
                      <TableCell className="font-medium text-foreground">
                        {cust.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {cust.email}
                      </TableCell>
                      <TableCell>
                        {cust.phone || (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={cust.isActive ? "default" : "secondary"}
                          className={
                            cust.isActive
                              ? "bg-emerald-600/15 text-emerald-700 hover:bg-emerald-600/20 dark:text-emerald-400"
                              : ""
                          }
                        >
                          {cust.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(cust.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => setPromoteTarget(cust)}
                          >
                            <ShieldCheck className="size-3.5" />
                            Promote to Manager
                          </Button>
                          <Button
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
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(promoteTarget)}
        onOpenChange={(open) => {
          if (!open) setPromoteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">
              Promote Customer to Manager
            </DialogTitle>
            <DialogDescription>
              Promote{" "}
              <span className="font-medium text-foreground">
                {promoteTarget?.name}
              </span>{" "}
              ({promoteTarget?.email}) to a Catering Manager? They will gain
              access to the manager dashboard and package creation.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPromoteTarget(null)}
              disabled={busyId === promoteTarget?.id}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handlePromote}
              disabled={busyId === promoteTarget?.id}
            >
              {busyId === promoteTarget?.id ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Promoting...
                </>
              ) : (
                "Confirm Promotion"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
