"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Eye,
  Loader2,
  Package,
  Pencil,
  Plus,
  Trash2,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from "@/lib/api-client";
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
import { Textarea } from "@/components/ui/textarea";
import { UI } from "@/lib/ui-theme";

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

function createEmptyForm(defaultCategoryId = "") {
  return {
    name: "",
    categoryId: defaultCategoryId,
    description: "",
    image: "",
    pricePerPerson: "",
    minGuests: "20",
    additionalInfo: "",
    isActive: true,
    menuItems: [createEmptyMenuItem()],
  };
}

function ManagerPackageCover({ src, alt }) {
  const [failedSrc, setFailedSrc] = useState("");
  const validSrc = src && src !== failedSrc ? src : "";

  if (!validSrc) {
    return (
      <div className="flex size-full flex-col items-center justify-center gap-1.5 bg-secondary/75 text-muted-foreground">
        <UtensilsCrossed className="size-8 text-sage/70" />
        <span className="text-[11px] font-medium text-muted-foreground/80">
          Menu Cover
        </span>
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt || "Catering package"}
      onError={() => setFailedSrc(src)}
      className="size-full object-cover transition-transform duration-300 ease-out group-hover/card:scale-105"
    />
  );
}

function PackagesSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <Card key={idx} className="overflow-hidden pt-0">
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <CardContent className="space-y-3 pt-4">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => createEmptyForm());
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [previewPackage, setPreviewPackage] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [pkgRes, catRes] = await Promise.all([
        apiGet("/api/packages/manager/mine", { auth: true }),
        apiGet("/api/categories"),
      ]);
      setPackages(Array.isArray(pkgRes?.data) ? pkgRes.data : []);
      const cats = Array.isArray(catRes?.data) ? catRes.data : [];
      setCategories(cats.filter((c) => c.isActive !== false));
    } catch (err) {
      toast.error(err?.message || "Failed to load packages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInitialData() {
      try {
        const [pkgRes, catRes] = await Promise.all([
          apiGet("/api/packages/manager/mine", { auth: true }),
          apiGet("/api/categories"),
        ]);
        if (!active) return;
        setPackages(Array.isArray(pkgRes?.data) ? pkgRes.data : []);
        const cats = Array.isArray(catRes?.data) ? catRes.data : [];
        setCategories(cats.filter((c) => c.isActive !== false));
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load packages.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInitialData();

    return () => {
      active = false;
    };
  }, []);

  const openCreateDialog = () => {
    setEditingId(null);
    setForm(createEmptyForm(categories[0]?.id || ""));
    setFormOpen(true);
  };

  const openEditDialog = (pkg) => {
    setEditingId(pkg.id);
    setForm({
      name: pkg.name || "",
      categoryId: pkg.categoryId || pkg.category?.id || categories[0]?.id || "",
      description: pkg.description || "",
      image: pkg.image || "",
      pricePerPerson: String(pkg.pricePerPerson ?? ""),
      minGuests: String(pkg.minGuests ?? "1"),
      additionalInfo: pkg.additionalInfo || "",
      isActive: pkg.isActive !== false,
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
    setFormOpen(true);
  };

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateMenuItem = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addMenuItemRow = () => {
    setForm((prev) => ({
      ...prev,
      menuItems: [...prev.menuItems, createEmptyMenuItem()],
    }));
  };

  const removeMenuItemRow = (index) => {
    if (form.menuItems.length <= 1) {
      toast.error("At least one menu item is required.");
      return;
    }
    setForm((prev) => ({
      ...prev,
      menuItems: prev.menuItems.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Package name is required.");
      return;
    }
    if (!form.categoryId) {
      toast.error("Please select a category.");
      return;
    }
    if (!form.description.trim()) {
      toast.error("Package description is required.");
      return;
    }
    if (!form.image.trim()) {
      toast.error("Package image URL is required.");
      return;
    }

    const rawPrice = String(form.pricePerPerson ?? "").trim();
    const pricePerPerson = Number(rawPrice);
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

    const minGuests = Number(form.minGuests);
    if (!Number.isInteger(minGuests) || minGuests < 1) {
      toast.error("Minimum guests must be a whole number of at least 1.");
      return;
    }

    if (!form.menuItems.length) {
      toast.error("At least one menu item is required.");
      return;
    }

    for (let i = 0; i < form.menuItems.length; i++) {
      const dishName = form.menuItems[i].name.trim();
      const dishDesc = form.menuItems[i].description.trim();
      if (!dishName) {
        toast.error(`Dish #${i + 1} requires a dish name.`);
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

    const payload = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      description: form.description.trim(),
      image: form.image.trim(),
      pricePerPerson,
      minGuests,
      additionalInfo: form.additionalInfo.trim(),
      isActive: Boolean(form.isActive),
      menuItems: form.menuItems.map((item) => ({
        name: item.name.trim(),
        foodCategory: item.foodCategory,
        description: item.description.trim(),
        image: item.image.trim(),
      })),
    };

    setSaving(true);
    try {
      if (editingId) {
        await apiPatch(`/api/packages/${editingId}`, payload, { auth: true });
        toast.success("Package updated successfully.");
      } else {
        await apiPost("/api/packages", payload, { auth: true });
        toast.success("Package created successfully.");
      }
      setFormOpen(false);
      await loadData();
    } catch (err) {
      toast.error(err?.message || "Failed to save package.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiDelete(`/api/packages/${deleteTarget.id}`, {
        auth: true,
      });
      toast.success(res?.message || "Package deleted.");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      toast.error(err?.message || "Failed to delete package.");
    } finally {
      setDeleting(false);
    }
  };

  const selectedCategoryName =
    categories.find((c) => c.id === form.categoryId)?.name ||
    "Select category";

  return (
    <div className={UI.page.dashboard}>
      <div className={UI.section.dashboardHeader}>
        <div className="space-y-1">
          <h2 className={UI.section.dashboardTitle}>My Catering Packages</h2>
          <p className={UI.section.dashboardSubtitle}>
            Create fixed-price catering packages with embedded course-by-course
            menus.
          </p>
        </div>
        <Button type="button" onClick={openCreateDialog}>
          <Plus className="size-4" />
          New Package
        </Button>
      </div>

      {loading ? (
        <PackagesSkeleton />
      ) : packages.length === 0 ? (
        <Card className={UI.card.empty}>
          <div className="mx-auto max-w-md space-y-3">
            <Package className="mx-auto size-10 text-sage/70" />
            <h3 className="font-heading text-xl font-medium text-foreground">
              No catering packages yet
            </h3>
            <p className="text-sm text-muted-foreground">
              Publish your first catering package with a structured menu so
              customers can discover and book your services.
            </p>
            <Button type="button" onClick={openCreateDialog}>
              <Plus className="size-4" />
              Create First Package
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg) => {
            const menuCount = Array.isArray(pkg.menuItems)
              ? pkg.menuItems.length
              : 0;
            return (
              <Card key={pkg.id} className={UI.card.hover}>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                  <ManagerPackageCover src={pkg.image} alt={pkg.name} />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <Badge
                      variant={pkg.isActive ? "default" : "secondary"}
                      className={
                        pkg.isActive
                          ? "bg-forest text-forest-foreground shadow-xs"
                          : "border border-border bg-background/92 text-muted-foreground backdrop-blur-sm"
                      }
                    >
                      {pkg.isActive ? "Active" : "Inactive"}
                    </Badge>
                    {pkg.isAdminHidden ? (
                      <Badge variant="destructive" className="shadow-xs">
                        Hidden by Admin
                      </Badge>
                    ) : null}
                    {pkg.isFeatured ? (
                      <Badge
                        variant="outline"
                        className="border-gold/55 bg-background/92 text-forest shadow-xs backdrop-blur-sm"
                      >
                        Featured
                      </Badge>
                    ) : null}
                  </div>
                </div>

                <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-4 pb-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="font-semibold text-forest">
                        {pkg.category?.name || "Uncategorized"}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <UtensilsCrossed className="size-3.5 text-sage" />
                        {menuCount} {menuCount === 1 ? "dish" : "dishes"}
                      </span>
                    </div>

                    <h3 className={`line-clamp-1 ${UI.section.cardTitle}`}>
                      {pkg.name}
                    </h3>

                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {pkg.description}
                    </p>
                  </div>

                  <div className="space-y-3.5 border-t border-border/80 pt-3.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-heading text-base font-semibold tabular-nums text-forest">
                        ৳{Number(pkg.pricePerPerson || 0).toLocaleString()}
                        <span className="text-xs font-normal text-muted-foreground">
                          {" "}
                          / person
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs tabular-nums text-muted-foreground">
                        <Users className="size-3.5 text-sage" />
                        Min {pkg.minGuests}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setPreviewPackage(pkg)}
                      >
                        <Eye className="size-3.5" />
                        Menu
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => openEditDialog(pkg)}
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Delete ${pkg.name}`}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setDeleteTarget(pkg)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-2xl">
          <DialogHeader className="pr-6">
            <DialogTitle className="font-heading text-xl text-forest">
              {editingId ? "Edit Catering Package" : "Create Catering Package"}
            </DialogTitle>
            <DialogDescription>
              Configure package pricing, minimum guest count, and your embedded
              course menu.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="min-w-0 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pkg-name">Package Name</Label>
                <Input
                  id="pkg-name"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Royal Shahi Wedding Feast"
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(val) => updateField("categoryId", val)}
                  disabled={saving}
                >
                  <SelectTrigger className="h-10 w-full bg-card">
                    <SelectValue>{selectedCategoryName}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pkg-description">Description</Label>
              <Textarea
                id="pkg-description"
                rows={3}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe the culinary experience, service style, and highlights..."
                required
                disabled={saving}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="pkg-price">Price / Person (৳)</Label>
                <Input
                  id="pkg-price"
                  type="number"
                  min="0.01"
                  max="1000000"
                  step="0.01"
                  value={form.pricePerPerson}
                  onChange={(e) =>
                    updateField("pricePerPerson", e.target.value)
                  }
                  placeholder="850.00"
                  required
                  disabled={saving}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pkg-guests">Minimum Guests</Label>
                <Input
                  id="pkg-guests"
                  type="number"
                  min="1"
                  step="1"
                  value={form.minGuests}
                  onChange={(e) => updateField("minGuests", e.target.value)}
                  placeholder="25"
                  required
                  disabled={saving}
                />
              </div>

              <div className="flex items-end">
                <label className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg border border-input bg-card px-3 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => updateField("isActive", e.target.checked)}
                    disabled={saving}
                    className="size-4 accent-primary"
                  />
                  <span>Active &amp; Listed</span>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pkg-image">Cover Image URL</Label>
              <Input
                id="pkg-image"
                type="url"
                value={form.image}
                onChange={(e) => updateField("image", e.target.value)}
                placeholder="https://images.unsplash.com/..."
                required
                disabled={saving}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pkg-info">Additional Info (Optional)</Label>
              <Input
                id="pkg-info"
                value={form.additionalInfo}
                onChange={(e) => updateField("additionalInfo", e.target.value)}
                placeholder="e.g. Includes chafing dishes, uniformed servers & crockery"
                disabled={saving}
              />
            </div>

            <div className="space-y-3.5 rounded-2xl border border-gold/35 bg-secondary/40 p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-heading text-base font-semibold text-forest">
                    Embedded Menu Builder ({form.menuItems.length})
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Add every course and dish included in this fixed-price
                    package.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addMenuItemRow}
                  disabled={saving}
                  className="bg-card"
                >
                  <Plus className="size-3.5" />
                  Add Dish
                </Button>
              </div>

              <div className="space-y-3">
                {form.menuItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="space-y-3 rounded-xl border border-border/85 bg-card p-3 shadow-2xs sm:p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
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
                        className="h-7 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => removeMenuItemRow(idx)}
                        disabled={saving || form.menuItems.length <= 1}
                      >
                        <Trash2 className="size-3.5" />
                        Remove
                      </Button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor={`dish-name-${idx}`}>Dish Name</Label>
                        <Input
                          id={`dish-name-${idx}`}
                          value={item.name}
                          onChange={(e) =>
                            updateMenuItem(idx, "name", e.target.value)
                          }
                          placeholder="e.g. Old Dhaka Mutton Kacchi"
                          required
                          disabled={saving}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label>Food Category</Label>
                        <Select
                          value={item.foodCategory}
                          onValueChange={(val) =>
                            updateMenuItem(idx, "foodCategory", val)
                          }
                          disabled={saving}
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
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor={`dish-desc-${idx}`}>Description</Label>
                        <Input
                          id={`dish-desc-${idx}`}
                          value={item.description}
                          onChange={(e) =>
                            updateMenuItem(idx, "description", e.target.value)
                          }
                          placeholder="Aromatic basmati rice with tender mutton"
                          maxLength={500}
                          required
                          disabled={saving}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor={`dish-img-${idx}`}>
                          Image URL (Optional)
                        </Label>
                        <Input
                          id={`dish-img-${idx}`}
                          type="url"
                          value={item.image}
                          onChange={(e) =>
                            updateMenuItem(idx, "image", e.target.value)
                          }
                          placeholder="https://..."
                          disabled={saving}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : editingId ? (
                  "Update Package"
                ) : (
                  "Create Package"
                )}
              </Button>
            </DialogFooter>
          </form>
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
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.name}
              </span>
              ? Packages with existing bookings will be safely archived.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Confirm Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PackageMenuDialog
        pkg={previewPackage}
        open={Boolean(previewPackage)}
        onOpenChange={(open) => {
          if (!open) setPreviewPackage(null);
        }}
      />
    </div>
  );
}
