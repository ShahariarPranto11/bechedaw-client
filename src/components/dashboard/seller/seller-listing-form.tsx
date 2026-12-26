"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import {
  ArrowLeft,
  ImagePlus,
  Info,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { createListing, fetchCategories, updateListing } from "@/lib/api";
import { isValidHttpUrl, uploadProfileImage } from "@/lib/auth-validation";
import type { Category } from "@/types/category";
import type { Listing, ListingCondition } from "@/types/listing";

const CONDITION_OPTIONS: { value: ListingCondition; label: string }[] = [
  { value: "new", label: "Brand New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used (Good)" },
  { value: "refurbished", label: "Refurbished" },
];

function extractCategoryId(listing?: Listing): string {
  if (!listing) return "";
  if (typeof listing.categoryId === "string") return listing.categoryId;
  return listing.categoryId?._id ?? "";
}

export function SellerListingForm({
  mode,
  initial,
}: {
  mode: "create" | "edit";
  initial?: Listing;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [categoryId, setCategoryId] = useState(extractCategoryId(initial));
  const [condition, setCondition] = useState<ListingCondition>(
    initial?.condition ?? "used",
  );
  const [price, setPrice] = useState(
    initial?.price ? String(initial.price) : "",
  );
  const [location, setLocation] = useState(initial?.location ?? "");
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [urlInput, setUrlInput] = useState("");

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories({ active: true }, controller.signal)
      .then((list) => {
        setCategories(list);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (images.length >= 6) {
      setErrorMsg("You can attach up to 6 photos per listing.");
      return;
    }

    setUploading(true);
    setErrorMsg(null);
    try {
      const url = await uploadProfileImage(file);
      setImages((prev) => [...prev, url]);
      toast.add({
        title: "Image uploaded",
        description: "Photo added to your listing gallery.",
        type: "success",
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not upload photo.";
      setErrorMsg(message);
      toast.add({ title: "Upload failed", description: message, type: "error" });
    } finally {
      setUploading(false);
    }
  }

  function handleAddImageUrl() {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!isValidHttpUrl(trimmed)) {
      setErrorMsg("Please enter a valid http:// or https:// image URL.");
      return;
    }
    if (images.length >= 6) {
      setErrorMsg("You can attach up to 6 photos per listing.");
      return;
    }
    if (images.includes(trimmed)) {
      setUrlInput("");
      return;
    }
    setErrorMsg(null);
    setImages((prev) => [...prev, trimmed]);
    setUrlInput("");
  }

  function handleRemoveImage(index: number) {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);

    const parsedPrice = Number(price);

    if (title.trim().length < 3) {
      setErrorMsg("Title must be at least 3 characters.");
      return;
    }
    if (description.trim().length < 10) {
      setErrorMsg("Description must be at least 10 characters.");
      return;
    }
    if (!categoryId) {
      setErrorMsg("Please select a category.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg("Price must be a valid amount greater than 0 BDT.");
      return;
    }
    if (location.trim().length < 2) {
      setErrorMsg("Please enter a pickup / shipping location (e.g. Dhaka).");
      return;
    }
    if (images.length === 0) {
      setErrorMsg("Please upload or add at least one product image.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        categoryId,
        condition,
        price: Math.round(parsedPrice),
        location: location.trim(),
        images,
      };

      if (mode === "create") {
        await createListing(payload);
        toast.add({
          title: "Listing submitted for approval",
          description:
            "Your item is now pending moderation and will go live once approved.",
          type: "success",
        });
      } else if (initial) {
        await updateListing(initial._id, payload);
        toast.add({
          title: "Listing updated",
          description:
            initial.status === "rejected"
              ? "Your listing has been resubmitted for admin review."
              : "Your listing changes have been saved.",
          type: "success",
        });
      }

      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not save listing.";
      setErrorMsg(message);
      toast.add({ title: "Save failed", description: message, type: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  const isSold = mode === "edit" && initial?.status === "sold";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard/seller/listings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-brand"
          >
            <ArrowLeft className="size-3.5" />
            Back to My Listings
          </Link>
          <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {mode === "create" ? "Create a New Listing" : "Edit Listing"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "create"
              ? "Provide clear photos, accurate condition details, and fair pricing in BDT."
              : "Update your item details. Editing a rejected listing resubmits it for moderation."}
          </p>
        </div>
      </div>

      {isSold && (
        <div className="flex items-start gap-3 rounded-2xl border border-ink/20 bg-ink-soft/60 px-4 py-3.5 text-sm text-ink">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            This listing has already been marked as <strong>sold</strong> and
            cannot be edited to preserve buyer order history.
          </p>
        </div>
      )}

      {mode === "create" && (
        <div className="flex items-start gap-3 rounded-2xl border border-brand/25 bg-brand-soft/60 px-4 py-3.5 text-sm text-ink">
          <Info className="mt-0.5 size-4 shrink-0 text-brand" />
          <p>
            New listings are saved with status <strong>Pending</strong> until an
            admin reviews and approves them for the public marketplace.
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl space-y-6 rounded-3xl border border-border bg-card p-6 shadow-surface sm:p-8"
      >
        {errorMsg && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-2.5 text-sm text-destructive"
          >
            {errorMsg}
          </p>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="listing-title" className="text-sm font-medium text-ink">
            Item Title
          </Label>
          <Input
            id="listing-title"
            type="text"
            placeholder="e.g. iPhone 13 128GB Midnight — Battery 89%"
            value={title}
            disabled={submitting || isSold}
            onChange={(e) => setTitle(e.target.value)}
            className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="listing-category"
              className="text-sm font-medium text-ink"
            >
              Category
            </Label>
            <select
              id="listing-category"
              value={categoryId}
              disabled={submitting || isSold}
              onChange={(e) => setCategoryId(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-input bg-surface-tinted/45 px-3.5 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-card focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
            >
              <option value="">Select a category…</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="listing-condition"
              className="text-sm font-medium text-ink"
            >
              Condition
            </Label>
            <select
              id="listing-condition"
              value={condition}
              disabled={submitting || isSold}
              onChange={(e) => setCondition(e.target.value as ListingCondition)}
              className="flex h-11 w-full rounded-xl border border-input bg-surface-tinted/45 px-3.5 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-card focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
            >
              {CONDITION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="listing-price" className="text-sm font-medium text-ink">
              Price (BDT ৳)
            </Label>
            <Input
              id="listing-price"
              type="number"
              min={1}
              step={1}
              placeholder="e.g. 28500"
              value={price}
              disabled={submitting || isSold}
              onChange={(e) => setPrice(e.target.value)}
              className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="listing-location"
              className="text-sm font-medium text-ink"
            >
              Location
            </Label>
            <Input
              id="listing-location"
              type="text"
              placeholder="e.g. Dhanmondi, Dhaka"
              value={location}
              disabled={submitting || isSold}
              onChange={(e) => setLocation(e.target.value)}
              className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="listing-description"
            className="text-sm font-medium text-ink"
          >
            Description
          </Label>
          <textarea
            id="listing-description"
            rows={5}
            placeholder="Describe condition, accessories included, usage history, and any defects honestly…"
            value={description}
            disabled={submitting || isSold}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-input bg-surface-tinted/45 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-card focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
          />
        </div>

        {/* Product Images */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label className="text-sm font-medium text-ink">
              Product Photos ({images.length}/6)
            </Label>
            <span className="text-xs text-muted-foreground">
              First image is used as the cover thumbnail
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={handleFileUpload}
            />
            <Button
              type="button"
              variant="outline"
              disabled={uploading || submitting || isSold || images.length >= 6}
              onClick={() => fileInputRef.current?.click()}
              className="h-10 shrink-0 rounded-xl px-4 font-semibold"
            >
              {uploading ? (
                <>
                  <Loader2 className="animate-spin" />
                  Uploading…
                </>
              ) : (
                <>
                  <ImagePlus />
                  Upload Photo
                </>
              )}
            </Button>

            <div className="flex flex-1 gap-2">
              <Input
                type="url"
                placeholder="Or paste an image URL (https://...)"
                value={urlInput}
                disabled={submitting || isSold || images.length >= 6}
                onChange={(e) => setUrlInput(e.target.value)}
                className="h-10 rounded-xl bg-surface-tinted/45 px-3 text-xs"
              />
              <Button
                type="button"
                variant="outline"
                disabled={submitting || isSold || !urlInput.trim()}
                onClick={handleAddImageUrl}
                className="h-10 shrink-0 rounded-xl px-3.5 text-xs font-semibold"
              >
                <Plus className="size-3.5" />
                Add URL
              </Button>
            </div>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
              {images.map((src, index) => (
                <div
                  key={`${src}-${index}`}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-muted"
                >
                  <Image
                    src={src}
                    alt={`Listing photo ${index + 1}`}
                    fill
                    sizes="(max-width: 640px) 50vw, 220px"
                    className="object-cover"
                  />
                  {index === 0 && (
                    <span className="absolute left-2 top-2 rounded-md bg-ink/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Cover
                    </span>
                  )}
                  {!isSold && (
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      aria-label={`Remove image ${index + 1}`}
                      className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-lg bg-card/90 text-destructive shadow-sm transition-colors hover:bg-destructive hover:text-white"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
          <Button
            type="submit"
            variant="brand"
            size="lg"
            disabled={submitting || uploading || isSold}
            className="h-11 rounded-xl px-6 font-semibold"
          >
            {submitting ? (
              <>
                <Loader2 className="animate-spin" />
                {mode === "create" ? "Publishing…" : "Saving…"}
              </>
            ) : (
              <>
                <Save className="size-4" />
                {mode === "create" ? "Submit Listing" : "Save Changes"}
              </>
            )}
          </Button>
          <Link
            href="/dashboard/seller/listings"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 rounded-xl px-5 font-semibold",
            )}
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
