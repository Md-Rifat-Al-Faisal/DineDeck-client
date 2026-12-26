"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Eye,
  Loader2,
  MoreHorizontal,
  Package,
  Pencil,
  Plus,
  Power,
  RotateCcw,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";

const FOOD_CATEGORIES = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
  "Other",
];

const VISIBILITY_OPTIONS = [
  { value: "all", label: "All Visibility States" },
  { value: "true", label: "Publicly Active" },
  { value: "false", label: "Manager Draft / Inactive" },
  { value: "hidden", label: "Admin Hidden" },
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

    const rawPrice = String(editForm.pricePerPerson ?? "").trim();
    const pricePerPerson = Number(rawPrice);
    const minGuests = Number(editForm.minGuests);

    if (!editForm.name.trim() || !editForm.description.trim()) {
      toast.error("Package name and description are required.");
      return;
    }
    if (
      !rawPrice ||
      !/^\d+(\.\d{1,2})?$/.test(rawPrice) ||
      !Number.isFinite(pricePerPerson) ||
      pricePerPerson < 0.01 ||
      pricePerPerson > 1000000
    ) {
      toast.error(
        "Price per person must be between ৳0.01 and ৳1,000,000 (up to 2 decimal places)."
      );
      return;
    }
    if (!Number.isInteger(minGuests) || minGuests < 1) {
      toast.error("Minimum guests must be an integer of at least 1.");
      return;
    }
    for (let i = 0; i < editForm.menuItems.length; i++) {
      const dishName = editForm.menuItems[i].name.trim();
      const dishDesc = editForm.menuItems[i].description.trim();
      if (!dishName) {
        toast.error(`Dish #${i + 1} requires a name.`);
        return;
      }
      if (!dishDesc) {
        toast.error(
          `Dish #${i + 1} requires a description (1–500 characters).`
        );
        return;
      }
      if (dishDesc.length > 500) {
        toast.error(
          `Dish #${i + 1} description must be 500 characters or fewer.`
        );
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
  const categoryOptions = activeCategories.length
    ? activeCategories
    : categories;

  const selectedFilterCategoryLabel =
    categoryFilter === "all"
      ? "All Categories"
      : categories.find((c) => c.id === categoryFilter)?.name ||
        "All Categories";

  const selectedVisibilityLabel =
    VISIBILITY_OPTIONS.find((opt) => opt.value === activeFilter)?.label ||
    "All Visibility States";

  const editCategoryLabel = editForm?.categoryId
    ? categories.find((c) => c.id === editForm.categoryId)?.name ||
      "Select Category"
    : "Select Category";

  const hasFilters =
    Boolean(search.trim()) ||
    categoryFilter !== "all" ||
    activeFilter !== "all";

  return (
    <div className={UI.page.dashboard}>
      <div className={UI.section.dashboardHeader}>
        <div className="space-y-1">
          <h2 className={UI.section.dashboardTitle}>
            Platform Packages Moderation
          </h2>
          <p className={UI.section.dashboardSubtitle}>
            Inspect complete embedded menus, edit package data, feature top
            offerings, or moderate marketplace visibility.
          </p>
        </div>
        {hasFilters ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch("");
              setCategoryFilter("all");
              setActiveFilter("all");
            }}
            className="text-terracotta hover:border-terracotta/40 hover:text-terracotta-hover"
          >
            <RotateCcw className="size-3.5" />
            Reset Filters
          </Button>
        ) : null}
      </div>

      <Card className={UI.card.default}>
        <CardContent className="pt-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className={UI.input.searchIcon} />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search packages by name..."
                className={UI.input.withIcon}
              />
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-10 w-full bg-card">
                <SelectValue>{selectedFilterCategoryLabel}</SelectValue>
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
              <SelectTrigger className="h-10 w-full bg-card">
                <SelectValue>{selectedVisibilityLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {VISIBILITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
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
      ) : packages.length === 0 ? (
        <Card className={UI.card.empty}>
          <div className="mx-auto max-w-md space-y-2">
            <Package className="mx-auto size-10 text-sage/70" />
            <h3 className="font-heading text-lg font-medium text-foreground">
              No packages found
            </h3>
            <p className="text-sm text-muted-foreground">
              No catering packages match your current filters.
            </p>
          </div>
        </Card>
      ) : (
        <Card className={UI.table.card}>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Package</TableHead>
                  <TableHead>Caterer</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Price / Person</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-4 text-right">Actions</TableHead>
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
                      <TableCell className="pl-4">
                        <div className="font-medium text-foreground">
                          {pkg.name}
                        </div>
                        <div className="text-xs tabular-nums text-muted-foreground">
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
                        {pkg.category?.name ? (
                          <Badge variant="secondary" className="text-forest">
                            {pkg.category.name}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-heading font-semibold tabular-nums text-forest">
                        ৳{Number(pkg.pricePerPerson || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          {pkg.isAdminHidden ? (
                            <Badge variant="destructive">Hidden by Admin</Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className={getStatusBadgeClass(
                                pkg.isActive ? "active" : "inactive"
                              )}
                            >
                              {pkg.isActive ? "Active" : "Inactive"}
                            </Badge>
                          )}
                          {pkg.isFeatured ? (
                            <Badge
                              variant="outline"
                              className="border-gold/45 bg-gold-soft text-forest"
                            >
                              Featured
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setPreviewTarget(pkg)}
                          >
                            <Eye className="size-3.5" />
                            Menu
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => openEditModal(pkg)}
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon-sm"
                                  disabled={isBusy}
                                  aria-label={`More actions for ${pkg.name}`}
                                />
                              }
                            >
                              <MoreHorizontal className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                              <DropdownMenuGroup>
                                <DropdownMenuLabel className="text-[11px] uppercase tracking-wider">
                                  Moderation Actions
                                </DropdownMenuLabel>
                              </DropdownMenuGroup>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                disabled={isBusy}
                                onClick={() => handleToggleFeatured(pkg)}
                              >
                                <Sparkles className="size-4 text-gold" />
                                {pkg.isFeatured
                                  ? "Remove from Featured"
                                  : "Mark as Featured"}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={isBusy}
                                onClick={() => handleToggleVisibility(pkg)}
                              >
                                <Power className="size-4 text-forest" />
                                {isHidden
                                  ? "Unhide & Restore"
                                  : "Hide from Catalog"}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                variant="destructive"
                                disabled={isBusy}
                                onClick={() => setDeleteTarget(pkg)}
                              >
                                <Trash2 className="size-4" />
                                Delete Package
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
        <DialogContent className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-2xl">
          <DialogHeader className="pr-6">
            <DialogTitle className="font-heading text-xl text-forest">
              Edit Platform Package
            </DialogTitle>
            <DialogDescription>
              Update package pricing, guest minimums, category, and embedded
              menu items.
            </DialogDescription>
          </DialogHeader>

          {editForm ? (
            <form onSubmit={handleSaveEdit} className="min-w-0 space-y-4">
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
                    <SelectTrigger className="h-10 w-full bg-card">
                      <SelectValue>{editCategoryLabel}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {categoryOptions.map((cat) => (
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
                    min="0.01"
                    max="1000000"
                    step="0.01"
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
                <div className="flex items-end">
                  <label className="flex h-10 w-full cursor-pointer items-center gap-2 rounded-lg border border-input bg-card px-3 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={editForm.isFeatured}
                      onChange={(e) =>
                        updateEditField("isFeatured", e.target.checked)
                      }
                      disabled={savingEdit}
                      className="size-4 accent-primary"
                    />
                    <span>Featured Listing</span>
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

              <div className="space-y-3 rounded-2xl border border-gold/35 bg-secondary/40 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-heading text-sm font-semibold text-forest">
                    Embedded Menu Items ({editForm.menuItems.length})
                  </h4>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addEditMenuItem}
                    disabled={savingEdit}
                    className="bg-card"
                  >
                    <Plus className="size-3.5" />
                    Add Dish
                  </Button>
                </div>

                <div className="space-y-2.5">
                  {editForm.menuItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="space-y-2.5 rounded-xl border border-border/85 bg-card p-3 shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <Badge
                          variant="outline"
                          className="border-gold/40 bg-gold-soft/55 text-xs font-semibold text-forest"
                        >
                          Dish #{idx + 1}
                        </Badge>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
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
                          <SelectTrigger className="h-10 w-full bg-card">
                            <SelectValue>{item.foodCategory}</SelectValue>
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
                          placeholder="Short description (required)"
                          maxLength={500}
                          required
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
            <DialogTitle className="font-heading text-lg text-forest">
              Delete Package
            </DialogTitle>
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
