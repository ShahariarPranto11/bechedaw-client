"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { cn } from "cn";
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileUp,
  Loader2,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  fetchMySellerApplication,
  submitSellerApplication,
} from "@/lib/api";
import { uploadProfileImage } from "@/lib/auth-validation";
import type { SellerApplication } from "@/types/seller-application";

interface FormErrors {
  businessName?: string;
  businessDescription?: string;
  nidOrDocument?: string;
}

export function BecomeSellerView() {
  const { user, isPending } = useCurrentUser();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || user.role !== "user") return;
    const controller = new AbortController();

    fetchMySellerApplication(controller.signal)
      .then((data) => {
        setApplication(data);
        setLoadedUserId(user._id);
      })
      .catch(() => {
        setApplication(null);
        setLoadedUserId(user._id);
      });

    return () => controller.abort();
  }, [user]);

  const loadingApplication = Boolean(
    user && user.role === "user" && loadedUserId !== user._id,
  );

  if (isPending || loadingApplication) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 rounded-3xl border border-border bg-card p-6 shadow-surface sm:p-8">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-12 w-48 rounded-xl" />
      </div>
    );
  }

  // Unauthenticated visitor
  if (!user) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 text-center shadow-elevated sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Store className="size-7" />
        </span>
        <h2 className="mt-5 font-heading text-2xl font-bold text-ink">
          Ready to start selling on Bechedaw?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Sign in with your existing buyer account to submit a seller
          application, or register directly as a new seller.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/login?callbackUrl=/become-seller"
            className={cn(
              buttonVariants({ variant: "brand", size: "xl" }),
              "rounded-xl px-6 font-semibold",
            )}
          >
            Sign In to Apply
          </Link>
          <Link
            href="/register?role=seller"
            className={cn(
              buttonVariants({ variant: "outline", size: "xl" }),
              "rounded-xl px-6 font-semibold",
            )}
          >
            Register as Seller
          </Link>
        </div>
      </div>
    );
  }

  // Admin info state
  if (user.role === "admin") {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 text-center shadow-surface sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-ink-soft text-ink">
          <ShieldCheck className="size-7" />
        </span>
        <h2 className="mt-5 font-heading text-2xl font-bold text-ink">
          You have Admin access
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Admin accounts oversee seller verification and listings rather than
          submitting seller applications.
        </p>
        <Link
          href="/dashboard/admin"
          className={cn(
            buttonVariants({ variant: "brand", size: "lg" }),
            "mt-6 h-11 rounded-xl px-6 font-semibold",
          )}
        >
          Go to Admin Dashboard
        </Link>
      </div>
    );
  }

  // Approved seller
  if (user.role === "seller" && user.sellerStatus === "approved") {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-success/30 bg-card p-8 text-center shadow-surface sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-success-soft text-success">
          <BadgeCheck className="size-7" />
        </span>
        <h2 className="mt-5 font-heading text-2xl font-bold text-ink">
          You&apos;re an approved seller!
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Your seller account is active. You can create listings, track sales,
          and manage your storefront profile from your dashboard.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard/seller"
            className={cn(
              buttonVariants({ variant: "brand", size: "lg" }),
              "h-11 rounded-xl px-6 font-semibold",
            )}
          >
            Open Seller Dashboard
          </Link>
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 rounded-xl px-6 font-semibold",
            )}
          >
            Browse Listings
          </Link>
        </div>
      </div>
    );
  }

  // Pending seller (registered via Sell role OR pending upgrade application)
  const isPendingReview =
    (user.role === "seller" && user.sellerStatus !== "rejected") ||
    application?.status === "pending";

  if (isPendingReview) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-brand/30 bg-card p-8 text-center shadow-elevated sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Clock className="size-7" />
        </span>
        <h2 className="mt-5 font-heading text-2xl font-bold text-ink">
          Seller application pending review
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Our moderation team is reviewing your seller details. Once approved,
          you&apos;ll unlock the seller dashboard and listing tools. You can
          keep browsing and buying right now!
        </p>

        {application && (
          <div className="mt-6 rounded-2xl border border-border bg-surface-tinted/60 p-4 text-left text-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Submitted Application
            </p>
            <p className="mt-1.5 font-heading text-base font-bold text-ink">
              {application.businessName}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {application.businessDescription}
            </p>
          </div>
        )}

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "brand", size: "lg" }),
              "h-11 rounded-xl px-6 font-semibold",
            )}
          >
            Explore Listings
          </Link>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 rounded-xl px-6 font-semibold",
            )}
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  async function handleDocUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setFieldErrors((prev) => ({ ...prev, nidOrDocument: undefined }));
    setFormError(null);
    setUploadingDoc(true);

    try {
      const url = await uploadProfileImage(file);
      setNidOrDocument(url);
      toast.add({
        title: "Document uploaded",
        description: "Your verification document is attached.",
        type: "success",
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not upload document.";
      setFieldErrors((prev) => ({ ...prev, nidOrDocument: message }));
      toast.add({
        title: "Upload failed",
        description: message,
        type: "error",
      });
    } finally {
      setUploadingDoc(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (uploadingDoc) {
      setFormError("Please wait for your document to finish uploading.");
      return;
    }

    const errors: FormErrors = {};
    if (businessName.trim().length < 2) {
      errors.businessName =
        "Please enter your shop or business name (at least 2 characters).";
    }
    if (businessDescription.trim().length < 10) {
      errors.businessDescription =
        "Please describe what you plan to sell (at least 10 characters).";
    }
    if (!nidOrDocument.trim()) {
      errors.nidOrDocument =
        "Please upload your NID/verification document or enter a valid reference.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const created = await submitSellerApplication({
        businessName: businessName.trim(),
        businessDescription: businessDescription.trim(),
        nidOrDocument: nidOrDocument.trim(),
      });
      setApplication(created);
      toast.add({
        title: "Application submitted!",
        description: "Our team will review your seller request shortly.",
        type: "success",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not submit your application.";
      setFormError(message);
      toast.add({
        title: "Submission failed",
        description: message,
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const wasRejected =
    application?.status === "rejected" ||
    (user.role === "seller" && user.sellerStatus === "rejected");

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-card p-6 shadow-elevated ring-1 ring-ink/[0.04] sm:p-8">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
          <Store className="size-3.5" />
          Seller Verification
        </span>
        <h2 className="mt-3 font-heading text-2xl font-bold text-ink">
          Apply to become a seller
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Share your business details and verification document. Approved
          sellers can list items, manage sales, and reach buyers across
          Bangladesh.
        </p>
      </div>

      {wasRejected && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>
            Your previous seller application was rejected. You can update your
            details below and submit a new application for review.
          </p>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>{formError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="space-y-2">
          <Label
            htmlFor="seller-business-name"
            className="text-sm font-medium text-ink"
          >
            Business / Store Name
          </Label>
          <Input
            id="seller-business-name"
            type="text"
            placeholder="e.g. Dhaka Pre-Owned Gadgets"
            value={businessName}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.businessName)}
            onChange={(event) => {
              setBusinessName(event.target.value);
              if (fieldErrors.businessName) {
                setFieldErrors((prev) => ({
                  ...prev,
                  businessName: undefined,
                }));
              }
            }}
            className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
          {fieldErrors.businessName && (
            <p role="alert" className="text-xs text-destructive">
              {fieldErrors.businessName}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="seller-business-desc"
            className="text-sm font-medium text-ink"
          >
            Business Description
          </Label>
          <Textarea
            id="seller-business-desc"
            rows={4}
            placeholder="Tell buyers and moderators what kinds of items you sell, your location, and your experience…"
            value={businessDescription}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.businessDescription)}
            onChange={(event) => {
              setBusinessDescription(event.target.value);
              if (fieldErrors.businessDescription) {
                setFieldErrors((prev) => ({
                  ...prev,
                  businessDescription: undefined,
                }));
              }
            }}
            className="min-h-28 rounded-xl bg-surface-tinted/45 px-3.5 py-3 focus-visible:bg-card"
          />
          {fieldErrors.businessDescription && (
            <p role="alert" className="text-xs text-destructive">
              {fieldErrors.businessDescription}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="seller-nid"
            className="text-sm font-medium text-ink"
          >
            NID or Verification Document
          </Label>
          <div className="space-y-3 rounded-2xl border border-border bg-surface-tinted/40 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="sr-only"
                onChange={handleDocUpload}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploadingDoc || submitting}
                onClick={() => fileInputRef.current?.click()}
                className="h-9 rounded-lg bg-card px-3 font-medium"
              >
                {uploadingDoc ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Uploading…
                  </>
                ) : (
                  <>
                    <FileUp />
                    Upload Document Image
                  </>
                )}
              </Button>
              {nidOrDocument && !uploadingDoc && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setNidOrDocument("")}
                  className="h-9 rounded-lg px-2.5 text-muted-foreground hover:text-destructive"
                >
                  <X />
                  Clear
                </Button>
              )}
              <span className="text-[11px] text-muted-foreground">
                PNG, JPG, WEBP or GIF (max 5 MB)
              </span>
            </div>

            <Input
              id="seller-nid"
              type="text"
              placeholder="Or enter NID number / document URL"
              value={nidOrDocument}
              disabled={uploadingDoc || submitting}
              aria-invalid={Boolean(fieldErrors.nidOrDocument)}
              onChange={(event) => {
                setNidOrDocument(event.target.value);
                if (fieldErrors.nidOrDocument) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    nidOrDocument: undefined,
                  }));
                }
              }}
              className="h-10 rounded-xl bg-card px-3 text-sm"
            />
          </div>
          {fieldErrors.nidOrDocument && (
            <p role="alert" className="text-xs text-destructive">
              {fieldErrors.nidOrDocument}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="brand"
          size="xl"
          disabled={submitting || uploadingDoc}
          className="w-full rounded-xl font-semibold sm:w-auto sm:min-w-[220px]"
        >
          {submitting ? (
            <>
              <Loader2 className="animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              <CheckCircle2 />
              Submit Application
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
