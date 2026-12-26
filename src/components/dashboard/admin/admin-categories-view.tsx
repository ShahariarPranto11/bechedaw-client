"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import {
  AlertCircle,
  FolderKanban,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  RotateCw,
  Save,
  Trash2,
  X,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchCategories,
  updateAdminCategory,
} from "@/lib/api";
import { isValidHttpUrl, uploadProfileImage } from "@/lib/auth-validation";
import type { Category } from "@/types/category";

export function AdminCategoriesView() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [retryToken, setRetryToken] = useState(0);

  // Create / Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchCategories({}, controller.signal)
      .then((data) => {
        setCategories(data);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setStatus("error");
      });

    return () => controller.abort();
  }, [retryToken]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
    setImage("");
    setIsActive(true);
    setFormError(null);
  }

  function startEdit(cat: Category) {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description);
    setImage(cat.image);
    setIsActive(cat.isActive);
    setFormError(null);
  }

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setFormError(null);
    try {
      const url = await uploadProfileImage(file);
      setImage(url);
      toast.add({ title: "Category image uploaded", type: "success" });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Could not upload image.";
      setFormError(msg);
      toast.add({ title: "Upload failed", description: msg, type: "error" });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (name.trim().length < 2) {
      setFormError("Category name must be at least 2 characters.");
      return;
    }
    if (description.trim().length < 5) {
      setFormError("Description must be at least 5 characters.");
      return;
    }
    if (!isValidHttpUrl(image.trim())) {
      setFormError("Please upload an image or enter a valid http(s) URL.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        image: image.trim(),
        isActive,
      };

      if (editingId) {
        await updateAdminCategory(editingId, payload);
        toast.add({ title: "Category updated", type: "success" });
      } else {
        await createAdminCategory(payload);
        toast.add({ title: "Category created", type: "success" });
      }

      resetForm();
      setRetryToken((prev) => prev + 1);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Could not save category.";
      setFormError(msg);
      toast.add({ title: "Save failed", description: msg, type: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeletingId(target._id);
    try {
      await deleteAdminCategory(target._id);
      setCategories((prev) => prev.filter((c) => c._id !== target._id));
      if (editingId === target._id) resetForm();
      toast.add({
        title: "Category deleted",
        description: `"${target.name}" has been removed.`,
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Cannot delete category",
        description:
          error instanceof Error ? error.message : "Delete failed.",
        type: "error",
      });
    } finally {
      setDeletingId(null);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Taxonomy
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Manage Categories
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create, edit, and organize marketplace categories. Categories with
          attached listings are protected from deletion.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Create / Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-3xl border border-border bg-card p-6 shadow-surface xl:col-span-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-lg font-bold text-ink">
              {editingId ? "Edit Category" : "New Category"}
            </h2>
            {editingId && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetForm}
                className="h-8 rounded-lg px-2 text-xs text-muted-foreground"
              >
                <X className="size-3.5" />
                Cancel Edit
              </Button>
            )}
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2 text-xs text-destructive"
            >
              {formError}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="cat-name" className="text-xs font-semibold text-ink">
              Category Name
            </Label>
            <Input
              id="cat-name"
              placeholder="e.g. Musical Instruments"
              value={name}
              disabled={saving}
              onChange={(e) => setName(e.target.value)}
              className="h-10 rounded-xl bg-surface-tinted/45 px-3"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cat-desc" className="text-xs font-semibold text-ink">
              Description
            </Label>
            <textarea
              id="cat-desc"
              rows={3}
              placeholder="Short description of items in this category…"
              value={description}
              disabled={saving}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-input bg-surface-tinted/45 px-3 py-2 text-sm outline-none focus:border-ring focus:bg-card"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cat-img" className="text-xs font-semibold text-ink">
              Cover Image
            </Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={handleFileUpload}
            />
            <div className="flex gap-2">
              <Input
                id="cat-img"
                type="url"
                placeholder="https://..."
                value={image}
                disabled={saving || uploading}
                onChange={(e) => setImage(e.target.value)}
                className="h-10 rounded-xl bg-surface-tinted/45 px-3 text-xs"
              />
              <Button
                type="button"
                variant="outline"
                disabled={saving || uploading}
                onClick={() => fileInputRef.current?.click()}
                className="h-10 shrink-0 rounded-xl px-3 text-xs"
              >
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ImagePlus className="size-4" />
                )}
              </Button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="size-4 accent-brand"
            />
            <span>Active (visible on storefront)</span>
          </label>

          <Button
            type="submit"
            variant="brand"
            size="lg"
            disabled={saving || uploading}
            className="h-10 w-full rounded-xl font-semibold"
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : editingId ? (
              <Save className="size-4" />
            ) : (
              <Plus className="size-4" />
            )}
            {editingId ? "Update Category" : "Create Category"}
          </Button>
        </form>

        {/* Categories List */}
        <div className="xl:col-span-8">
          {status === "loading" && (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-20 w-full rounded-2xl" />
              ))}
            </div>
          )}

          {status === "error" && (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-surface">
              <AlertCircle className="size-8 text-destructive" />
              <h2 className="mt-3 font-heading text-lg font-bold text-ink">
                Could not load categories
              </h2>
              <Button
                type="button"
                variant="brand"
                size="lg"
                onClick={() => {
                  setStatus("loading");
                  setRetryToken((prev) => prev + 1);
                }}
                className="mt-5 h-10 rounded-xl px-5 font-semibold"
              >
                <RotateCw className="size-4" />
                Try Again
              </Button>
            </div>
          )}

          {status === "ready" && categories.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/80 px-6 py-16 text-center">
              <FolderKanban className="size-8 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">
                No categories created yet.
              </p>
            </div>
          )}

          {status === "ready" && categories.length > 0 && (
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-surface">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="border-b border-border bg-surface-tinted/60 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    <tr>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Live Listings</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {categories.map((cat) => (
                      <tr
                        key={cat._id}
                        className="transition-colors hover:bg-surface-tinted/35"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-muted">
                              {cat.image && (
                                <Image
                                  src={cat.image}
                                  alt={cat.name}
                                  fill
                                  sizes="44px"
                                  className="object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-ink">
                                {cat.name}
                              </p>
                              <p className="max-w-[260px] truncate text-xs text-muted-foreground">
                                {cat.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 font-heading font-bold text-ink">
                          {cat.listingCount ?? 0}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={
                              cat.isActive
                                ? "rounded-md border border-success/25 bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success"
                                : "rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground"
                            }
                          >
                            {cat.isActive ? "Active" : "Hidden"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => startEdit(cat)}
                              className="h-8 rounded-lg px-2.5 text-xs font-semibold"
                            >
                              <Pencil className="size-3.5" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={deletingId === cat._id}
                              onClick={() => setDeleteTarget(cat)}
                              className="h-8 rounded-lg border-destructive/25 px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10"
                            >
                              {deletingId === cat._id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="size-3.5" />
                              )}
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{deleteTarget?.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              This action permanently removes the category. Categories that
              still have listings attached will be blocked automatically.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(deletingId)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={Boolean(deletingId)}
              onClick={handleConfirmDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Delete Category
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
