"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Eye,
  Loader2,
  Package,
  Pencil,
  Plus,
  Power,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { apiDelete, apiGet, apiPatch } from "@/lib/api-client";
import { PackageMenuDialog } from "@/components/packages/PackageMenuDialog";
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

const FOOD_CATEGORIES = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
  "Other",
];

function createEmptyMenuItem() {
  return {
    name: "",
    foodCategory: "Main Course",
    description: "",
    image: "",
  };
}

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [activeFilter, setActiveFilter] = useState("all");
  const [busyId, setBusyId] = useState("");

  const [previewTarget, setPreviewTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const requestSeqRef = useRef(0);

  useEffect(() => {
    let active = true;
    apiGet("/api/categories/admin", { auth: true })
      .then((res) => {
        if (active) {
          setCategories(Array.isArray(res?.data) ? res.data : []);
        }
      })
      .catch(() => {
        apiGet("/api/categories")
          .then((res) => {
            if (active) {
              setCategories(Array.isArray(res?.data) ? res.data : []);
            }
          })
          .catch(() => {});
      });
    return () => {
      active = false;
    };
  }, []);

  const loadPackages = useCallback(
    async (queryText, categoryVal, statusVal, signal) => {
      const reqId = ++requestSeqRef.current;
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (queryText.trim()) params.set("search", queryText.trim());
        if (categoryVal && categoryVal !== "all") {
          params.set("categoryId", categoryVal);
        }
        if (statusVal === "true" || statusVal === "false") {
          params.set("isActive", statusVal);
        } else if (statusVal === "hidden") {
          params.set("isAdminHidden", "true");
        }
        const qs = params.toString();
        const res = await apiGet(`/api/packages/admin${qs ? `?${qs}` : ""}`, {
          auth: true,
          signal,
        });
        if (reqId !== requestSeqRef.current) return;
        setPackages(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        if (err?.name === "AbortError" || reqId !== requestSeqRef.current) {
          return;
        }
        toast.error(err?.message || "Failed to load platform packages.");
      } finally {
        if (reqId === requestSeqRef.current) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadPackages(search, categoryFilter, activeFilter, controller.signal);
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, categoryFilter, activeFilter, loadPackages]);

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
      await loadPackages(search, categoryFilter, activeFilter);
    } catch (err) {
      toast.error(err?.message || "Failed to update featured state.");
    } finally {
      setBusyId("");
    }
  };

  const handleToggleVisibility = async (pkg) => {
    setBusyId(pkg.id);
    const currentlyHidden = pkg.isAdminHidden === true || !pkg.isActive;
    try {
      await apiPatch(
        `/api/packages/${pkg.id}`,
        {
          isAdminHidden: !currentlyHidden,
          ...(currentlyHidden ? { isActive: true } : {}),
        },
        { auth: true }
      );
      toast.success(
        currentlyHidden
          ? "Package restored to public catalog."
          : "Package hidden by admin moderation."
      );
      await loadPackages(search, categoryFilter, activeFilter);
    } catch (err) {
      toast.error(err?.message || "Failed to update package visibility.");
    } finally {
      setBusyId("");
    }
  };

  const openEditModal = (pkg) => {
    setEditTarget(pkg);
    setEditForm({
      name: pkg.name || "",
      categoryId:
        pkg.categoryId || pkg.category?.id || categories[0]?.id || "",
      description: pkg.description || "",
      image: pkg.image || "",
      pricePerPerson: String(pkg.pricePerPerson ?? ""),
      minGuests: String(pkg.minGuests ?? "1"),
      additionalInfo: pkg.additionalInfo || "",
      isActive: pkg.isActive !== false,
      isFeatured: pkg.isFeatured === true,
      menuItems:
        Array.isArray(pkg.menuItems) && pkg.menuItems.length > 0
          ? pkg.menuItems.map((item) => ({
              name: item.name || "",
              foodCategory: item.foodCategory || "Main Course",
              description: item.description || "",
              image: item.image || "",
            }))
          : [createEmptyMenuItem()],
    });
  };

  const updateEditField = (field, value) => {
    setEditForm((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const updateEditMenuItem = (index, field, value) => {
    setEditForm((prev) =>
      prev
        ? {
            ...prev,
            menuItems: prev.menuItems.map((item, idx) =>
              idx === index ? { ...item, [field]: value } : item
            ),
          }
        : prev
    );
  };

  const addEditMenuItem = () => {
    setEditForm((prev) =>
      prev
        ? { ...prev, menuItems: [...prev.menuItems, createEmptyMenuItem()] }
        : prev
    );
  };

  const removeEditMenuItem = (index) => {
    if (!editForm || editForm.menuItems.length <= 1) {
      toast.error("At least one menu item is required.");
      return;
    }
    setEditForm((prev) => ({
      ...prev,
      menuItems: prev.menuItems.filter((_, idx) => idx !== index),
    }));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget || !editForm) return;

    const pricePerPerson = Number(editForm.pricePerPerson);
    const minGuests = Number(editForm.minGuests);

    if (!editForm.name.trim() || !editForm.description.trim()) {
      toast.error("Package name and description are required.");
      return;
    }
    if (!Number.isFinite(pricePerPerson) || pricePerPerson <= 0) {
      toast.error("Price per person must be greater than 0.");
      return;
    }
    if (!Number.isInteger(minGuests) || minGuests < 1) {
      toast.error("Minimum guests must be an integer of at least 1.");
      return;
    }
    for (let i = 0; i < editForm.menuItems.length; i++) {
      if (!editForm.menuItems[i].name.trim()) {
        toast.error(`Dish #${i + 1} requires a name.`);
        return;
      }
    }

    setSavingEdit(true);
    try {
      await apiPatch(
        `/api/packages/${editTarget.id}`,
        {
          name: editForm.name.trim(),
          categoryId: editForm.categoryId,
          description: editForm.description.trim(),
          image: editForm.image.trim(),
          pricePerPerson,
          minGuests,
          additionalInfo: editForm.additionalInfo.trim(),
          isActive: Boolean(editForm.isActive),
          isFeatured: Boolean(editForm.isFeatured),
          menuItems: editForm.menuItems.map((item) => ({
            name: item.name.trim(),
            foodCategory: item.foodCategory,
            description: item.description.trim(),
            image: item.image.trim(),
          })),
        },
        { auth: true }
      );
      toast.success("Package updated successfully.");
      setEditTarget(null);
      setEditForm(null);
      await loadPackages(search, categoryFilter, activeFilter);
    } catch (err) {
      toast.error(err?.message || "Failed to update package.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await apiDelete(`/api/packages/${deleteTarget.id}`, { auth: true });
      toast.success("Package archived successfully.");
      setDeleteTarget(null);
      await loadPackages(search, categoryFilter, activeFilter);
    } catch (err) {
      toast.error(err?.message || "Failed to delete package.");
    } finally {
      setBusyId("");
    }
  };

  const activeCategories = categories.filter((c) => c.isActive !== false);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Platform Packages Moderation
        </h2>
        <p className="text-sm text-muted-foreground">
          Inspect complete embedded menus, edit package data, feature top
          offerings, or moderate marketplace visibility.
        </p>
      </div>

      <Card className="border-border/80">
        <CardContent className="space-y-4 pt-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search packages by name..."
                className="pl-9"
              />
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={activeFilter} onValueChange={setActiveFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Visibility States</SelectItem>
                <SelectItem value="true">Publicly Active</SelectItem>
                <SelectItem value="false">Manager Draft / Inactive</SelectItem>
                <SelectItem value="hidden">Admin Hidden</SelectItem>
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
                  const isHidden = pkg.isAdminHidden === true || !pkg.isActive;
                  const dishCount = Array.isArray(pkg.menuItems)
                    ? pkg.menuItems.length
                    : 0;
                  return (
                    <TableRow key={pkg.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">
                          {pkg.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Min {pkg.minGuests} guests · {dishCount}{" "}
                          {dishCount === 1 ? "dish" : "dishes"}
                        </div>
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
                          {pkg.isAdminHidden ? (
                            <Badge variant="destructive">Hidden by Admin</Badge>
                          ) : (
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
                          )}
                          {pkg.isFeatured ? (
                            <Badge
                              variant="outline"
                              className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                            >
                              Featured
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPreviewTarget(pkg)}
                          >
                            <Eye className="size-3.5" />
                            Menu
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => openEditModal(pkg)}
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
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
                            onClick={() => handleToggleVisibility(pkg)}
                          >
                            <Power className="size-3.5" />
                            {isHidden ? "Unhide" : "Hide"}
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

      <PackageMenuDialog
        pkg={previewTarget}
        open={Boolean(previewTarget)}
        onOpenChange={(open) => {
          if (!open) setPreviewTarget(null);
        }}
      />

      <Dialog
        open={Boolean(editTarget && editForm)}
        onOpenChange={(open) => {
          if (!open) {
            setEditTarget(null);
            setEditForm(null);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Edit Platform Package
            </DialogTitle>
            <DialogDescription>
              Update package pricing, guest minimums, category, and embedded
              menu items.
            </DialogDescription>
          </DialogHeader>

          {editForm ? (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-pkg-name">Package Name</Label>
                  <Input
                    id="admin-pkg-name"
                    value={editForm.name}
                    onChange={(e) => updateEditField("name", e.target.value)}
                    required
                    disabled={savingEdit}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select
                    value={editForm.categoryId}
                    onValueChange={(val) => updateEditField("categoryId", val)}
                    disabled={savingEdit}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(activeCategories.length
                        ? activeCategories
                        : categories
                      ).map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-pkg-desc">Description</Label>
                <Textarea
                  id="admin-pkg-desc"
                  rows={3}
                  value={editForm.description}
                  onChange={(e) =>
                    updateEditField("description", e.target.value)
                  }
                  required
                  disabled={savingEdit}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-pkg-price">Price / Person (৳)</Label>
                  <Input
                    id="admin-pkg-price"
                    type="number"
                    min="1"
                    step="1"
                    value={editForm.pricePerPerson}
                    onChange={(e) =>
                      updateEditField("pricePerPerson", e.target.value)
                    }
                    required
                    disabled={savingEdit}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="admin-pkg-guests">Minimum Guests</Label>
                  <Input
                    id="admin-pkg-guests"
                    type="number"
                    min="1"
                    step="1"
                    value={editForm.minGuests}
                    onChange={(e) =>
                      updateEditField("minGuests", e.target.value)
                    }
                    required
                    disabled={savingEdit}
                  />
                </div>
                <div className="flex items-end gap-2 pb-1">
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-input px-3 py-2 text-xs">
                    <input
                      type="checkbox"
                      checked={editForm.isFeatured}
                      onChange={(e) =>
                        updateEditField("isFeatured", e.target.checked)
                      }
                      disabled={savingEdit}
                      className="size-4 accent-primary"
                    />
                    <span>Featured</span>
                  </label>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-pkg-image">Cover Image URL</Label>
                <Input
                  id="admin-pkg-image"
                  type="url"
                  value={editForm.image}
                  onChange={(e) => updateEditField("image", e.target.value)}
                  required
                  disabled={savingEdit}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-pkg-info">Additional Info</Label>
                <Input
                  id="admin-pkg-info"
                  value={editForm.additionalInfo}
                  onChange={(e) =>
                    updateEditField("additionalInfo", e.target.value)
                  }
                  disabled={savingEdit}
                />
              </div>

              <div className="space-y-3 rounded-xl border border-border/80 bg-secondary/25 p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-sm font-semibold text-foreground">
                    Embedded Menu Items ({editForm.menuItems.length})
                  </h4>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addEditMenuItem}
                    disabled={savingEdit}
                  >
                    <Plus className="size-3.5" />
                    Add Dish
                  </Button>
                </div>

                <div className="space-y-2.5">
                  {editForm.menuItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="space-y-2.5 rounded-lg border border-border/80 bg-background p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">
                          Dish #{idx + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-xs text-destructive"
                          disabled={
                            savingEdit || editForm.menuItems.length <= 1
                          }
                          onClick={() => removeEditMenuItem(idx)}
                        >
                          Remove
                        </Button>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <Input
                          value={item.name}
                          onChange={(e) =>
                            updateEditMenuItem(idx, "name", e.target.value)
                          }
                          placeholder="Dish name"
                          required
                          disabled={savingEdit}
                        />
                        <Select
                          value={item.foodCategory}
                          onValueChange={(val) =>
                            updateEditMenuItem(idx, "foodCategory", val)
                          }
                          disabled={savingEdit}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FOOD_CATEGORIES.map((fc) => (
                              <SelectItem key={fc} value={fc}>
                                {fc}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <Input
                          value={item.description}
                          onChange={(e) =>
                            updateEditMenuItem(
                              idx,
                              "description",
                              e.target.value
                            )
                          }
                          placeholder="Short description"
                          disabled={savingEdit}
                        />
                        <Input
                          type="url"
                          value={item.image}
                          onChange={(e) =>
                            updateEditMenuItem(idx, "image", e.target.value)
                          }
                          placeholder="Image URL (optional)"
                          disabled={savingEdit}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditTarget(null);
                    setEditForm(null);
                  }}
                  disabled={savingEdit}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={savingEdit}>
                  {savingEdit ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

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
              Are you sure you want to archive{" "}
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
                  Archiving...
                </>
              ) : (
                "Confirm Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
