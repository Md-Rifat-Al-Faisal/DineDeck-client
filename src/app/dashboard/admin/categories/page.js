"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FolderTree,
  Loader2,
  Pencil,
  Plus,
  Power,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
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

const EMPTY_FORM = {
  name: "",
  description: "",
  image: "",
  isActive: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCategories = useCallback(async () => {
    try {
      const res = await apiGet("/api/categories/admin", { auth: true });
      setCategories(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      toast.error(err?.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const res = await apiGet("/api/categories/admin", { auth: true });
        if (!active) return;
        setCategories(Array.isArray(res?.data) ? res.data : []);
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load categories.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      active = false;
    };
  }, []);

  const openCreateDialog = () => {
    setEditingCategory(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEditDialog = (category) => {
    setEditingCategory(category);
    setForm({
      name: category.name || "",
      description: category.description || "",
      image: category.image || "",
      isActive: category.isActive !== false,
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      toast.error("Category name is required.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: trimmedName,
        description: form.description.trim(),
        image: form.image.trim(),
        isActive: form.isActive,
      };
      if (editingCategory) {
        await apiPatch(`/api/categories/${editingCategory.id}`, payload, {
          auth: true,
        });
        toast.success("Category updated successfully.");
      } else {
        await apiPost("/api/categories", payload, { auth: true });
        toast.success("Category created successfully.");
      }
      setDialogOpen(false);
      await loadCategories();
    } catch (err) {
      toast.error(err?.message || "Failed to save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (category) => {
    setBusyId(category.id);
    try {
      await apiPatch(
        `/api/categories/${category.id}`,
        { isActive: !category.isActive },
        { auth: true }
      );
      toast.success(
        `Category ${category.isActive ? "deactivated" : "activated"}.`
      );
      await loadCategories();
    } catch (err) {
      toast.error(err?.message || "Failed to update category status.");
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await apiDelete(`/api/categories/${deleteTarget.id}`, { auth: true });
      toast.success("Category deleted successfully.");
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      toast.error(err?.message || "Failed to delete category.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Catering Categories
          </h2>
          <p className="text-sm text-muted-foreground">
            Create, organize, and moderate event categories available across the
            marketplace.
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="size-4" />
          Add Category
        </Button>
      </div>

      <Card className="border-border/80">
        <CardContent className="pt-6">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-secondary/30 px-6 py-12 text-center">
              <FolderTree className="mb-3 size-8 text-muted-foreground/50" />
              <p className="font-serif text-base font-medium text-foreground">
                No categories found
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add your first catering category to help customers browse menus.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead className="text-right">Packages</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((cat) => {
                  const isBusy = busyId === cat.id;
                  return (
                    <TableRow key={cat.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">
                          {cat.name}
                        </div>
                        {cat.description ? (
                          <div className="max-w-xs truncate text-xs text-muted-foreground">
                            {cat.description}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {cat.slug}
                      </TableCell>
                      <TableCell className="text-right">
                        {Number(cat.packageCount || 0).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={cat.isActive ? "default" : "secondary"}
                          className={
                            cat.isActive
                              ? "bg-emerald-600/15 text-emerald-700 hover:bg-emerald-600/20 dark:text-emerald-400"
                              : ""
                          }
                        >
                          {cat.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => openEditDialog(cat)}
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleToggleActive(cat)}
                          >
                            <Power className="size-3.5" />
                            {cat.isActive ? "Deactivate" : "Activate"}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(cat)}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editingCategory ? "Edit Category" : "Create Category"}
            </DialogTitle>
            <DialogDescription>
              {editingCategory
                ? "Update category metadata and marketplace visibility."
                : "Add a new catering category for event packages."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Category Name</Label>
              <Input
                id="cat-name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g. Wedding Feast"
                required
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Short description of this catering category..."
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cat-image">Cover Image URL</Label>
              <Input
                id="cat-image"
                type="url"
                value={form.image}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, image: e.target.value }))
                }
                placeholder="https://example.com/category.jpg"
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label>Visibility</Label>
              <Select
                value={form.isActive ? "true" : "false"}
                onValueChange={(val) =>
                  setForm((prev) => ({ ...prev, isActive: val === "true" }))
                }
                disabled={saving}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Active (Visible)</SelectItem>
                  <SelectItem value="false">Inactive (Hidden)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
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
                ) : editingCategory ? (
                  "Save Changes"
                ) : (
                  "Create Category"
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
            <DialogTitle className="font-serif">Delete Category</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.name}
              </span>
              ? Categories still used by active packages cannot be deleted.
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
                "Delete Category"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
