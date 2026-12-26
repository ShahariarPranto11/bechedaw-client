"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, ImagePlus, Loader2, Save, X } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  fetchMyProfile,
  updateMyProfile,
  type UserProfileRecord,
} from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { isValidHttpUrl, uploadProfileImage } from "@/lib/auth-validation";

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function SellerProfileFormInner({ initial }: { initial: UserProfileRecord }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initial.name || "");
  const [businessName, setBusinessName] = useState(initial.businessName || "");
  const [businessDescription, setBusinessDescription] = useState(
    initial.businessDescription || "",
  );
  const [phone, setPhone] = useState(initial.phone || "");
  const [address, setAddress] = useState(initial.address || "");
  const [profileImage, setProfileImage] = useState(initial.profileImage || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const trimmedImg = profileImage.trim();
  const hasPreview = isValidHttpUrl(trimmedImg);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setErrorMsg(null);
    try {
      const url = await uploadProfileImage(file);
      setProfileImage(url);
      toast.add({
        title: "Photo uploaded",
        description: "Click Save Changes to update your seller profile.",
        type: "success",
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to upload photo.";
      setErrorMsg(message);
      toast.add({ title: "Upload failed", description: message, type: "error" });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg("Full name must be at least 2 characters.");
      return;
    }
    if (businessName.trim().length < 2) {
      setErrorMsg("Business or shop name must be at least 2 characters.");
      return;
    }
    if (trimmedImg && !isValidHttpUrl(trimmedImg)) {
      setErrorMsg("Please enter a valid http:// or https:// image URL.");
      return;
    }

    setSaving(true);
    try {
      await updateMyProfile({
        name: name.trim(),
        businessName: businessName.trim(),
        businessDescription: businessDescription.trim(),
        phone: phone.trim(),
        address: address.trim(),
        profileImage: trimmedImg,
      });

      await authClient
        .getSession({ query: { disableCookieCache: true } })
        .catch(() => {});

      toast.add({
        title: "Seller profile updated",
        description: "Your shop and contact details have been saved.",
        type: "success",
      });
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not save changes.";
      setErrorMsg(message);
      toast.add({ title: "Update failed", description: message, type: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-6 rounded-3xl border border-border bg-card p-6 shadow-surface sm:p-8"
    >
      {/* Avatar & Verified Badge */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <Avatar className="size-16 shrink-0 ring-2 ring-border">
          {hasPreview && <AvatarImage src={trimmedImg} alt={name} />}
          <AvatarFallback className="bg-ink-soft text-base font-bold text-ink">
            {getInitials(businessName || name || "BD")}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
              <BadgeCheck className="size-3.5" />
              Verified Seller
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={handleFileChange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading || saving}
              onClick={() => fileInputRef.current?.click()}
              className="h-8 rounded-lg px-3 text-xs font-medium"
            >
              {uploading ? (
                <>
                  <Loader2 className="animate-spin" />
                  Uploading…
                </>
              ) : (
                <>
                  <ImagePlus />
                  Change Photo
                </>
              )}
            </Button>
            {profileImage && !uploading && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setProfileImage("")}
                className="h-8 rounded-lg px-2 text-xs text-muted-foreground hover:text-destructive"
              >
                <X />
                Clear
              </Button>
            )}
          </div>
          <Input
            type="url"
            placeholder="Or paste a logo/avatar URL (https://...)"
            value={profileImage}
            disabled={uploading || saving}
            onChange={(event) => setProfileImage(event.target.value)}
            className="h-9 rounded-lg bg-surface-tinted/45 px-3 text-xs"
          />
        </div>
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-2.5 text-sm text-destructive"
        >
          {errorMsg}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label
            htmlFor="seller-business-name"
            className="text-sm font-medium text-ink"
          >
            Business / Shop Name
          </Label>
          <Input
            id="seller-business-name"
            type="text"
            placeholder="e.g. Dhaka Tech Hub"
            value={businessName}
            disabled={saving}
            onChange={(event) => setBusinessName(event.target.value)}
            className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="seller-name" className="text-sm font-medium text-ink">
            Owner Full Name
          </Label>
          <Input
            id="seller-name"
            type="text"
            value={name}
            disabled={saving}
            onChange={(event) => setName(event.target.value)}
            className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="seller-business-desc"
          className="text-sm font-medium text-ink"
        >
          Business Description
        </Label>
        <textarea
          id="seller-business-desc"
          rows={3}
          placeholder="Tell buyers what you specialize in, pickup options, and warranty/return policies…"
          value={businessDescription}
          disabled={saving}
          onChange={(event) => setBusinessDescription(event.target.value)}
          className="w-full rounded-xl border border-input bg-surface-tinted/45 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-card focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="seller-phone" className="text-sm font-medium text-ink">
            Contact Phone
          </Label>
          <Input
            id="seller-phone"
            type="tel"
            placeholder="e.g. 01711-000000"
            value={phone}
            disabled={saving}
            onChange={(event) => setPhone(event.target.value)}
            className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="seller-email" className="text-sm font-medium text-ink">
            Account Email (Read-only)
          </Label>
          <Input
            id="seller-email"
            type="email"
            value={initial.email}
            disabled
            className="h-11 rounded-xl bg-muted/60 px-3.5 text-muted-foreground"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="seller-address" className="text-sm font-medium text-ink">
          Shop / Pickup Address
        </Label>
        <Input
          id="seller-address"
          type="text"
          placeholder="House, Road, Area, City"
          value={address}
          disabled={saving}
          onChange={(event) => setAddress(event.target.value)}
          className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
        />
      </div>

      <Button
        type="submit"
        variant="brand"
        size="lg"
        disabled={saving || uploading}
        className="h-11 rounded-xl px-6 font-semibold"
      >
        {saving ? (
          <>
            <Loader2 className="animate-spin" />
            Saving…
          </>
        ) : (
          <>
            <Save className="size-4" />
            Save Seller Profile
          </>
        )}
      </Button>
    </form>
  );
}

export function SellerProfileView() {
  const { user } = useCurrentUser();
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetchMyProfile(controller.signal)
      .then((data) => {
        setProfile(data);
        setLoaded(true);
      })
      .catch(() => {
        setLoaded(true);
      });

    return () => controller.abort();
  }, []);

  const initial: UserProfileRecord | null =
    profile ??
    (user
      ? {
          _id: user._id,
          name: user.name,
          email: user.email,
          profileImage: user.profileImage ?? "",
        }
      : null);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Storefront Identity
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Seller Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your business name, description, avatar, and contact details
          shown to buyers on your listings.
        </p>
      </div>

      {!loaded || !initial ? (
        <Skeleton className="h-[520px] max-w-2xl rounded-3xl" />
      ) : (
        <SellerProfileFormInner key={initial._id} initial={initial} />
      )}
    </div>
  );
}
