"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Info,
  Loader2,
  ShoppingBag,
  Store,
  UserPlus,
  X,
} from "lucide-react";

import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useCurrentUser } from "@/hooks/use-current-user";
import { authClient } from "@/lib/auth-client";
import {
  checkPasswordRules,
  isValidEmail,
  isValidHttpUrl,
  uploadProfileImage,
} from "@/lib/auth-validation";

type RegisterRole = "user" | "seller";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  profileImage?: string;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "BD";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function RegisterFormSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>
      <Skeleton className="h-11 w-full rounded-xl" />
      <Skeleton className="h-11 w-full rounded-xl" />
      <Skeleton className="h-16 w-full rounded-2xl" />
      <Skeleton className="h-12 w-full rounded-xl" />
    </div>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user, isPending } = useCurrentUser();

  const initialRole: RegisterRole =
    searchParams.get("role") === "seller" ? "seller" : "user";

  const [role, setRole] = useState<RegisterRole>(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profileImageUrl, setProfileImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isPending && user) {
      router.replace("/");
    }
  }, [isPending, user, router]);

  if (isPending || user) {
    return <RegisterFormSkeleton />;
  }

  const passwordRules = checkPasswordRules(password);
  const trimmedImage = profileImageUrl.trim();
  const hasValidPreview = isValidHttpUrl(trimmedImage);

  function clearFieldError(field: keyof RegisterErrors) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError(null);
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    clearFieldError("profileImage");
    setUploadingImage(true);

    try {
      const uploadedUrl = await uploadProfileImage(file);
      setProfileImageUrl(uploadedUrl);
      toast.add({
        title: "Photo uploaded",
        description: "Your profile photo is ready.",
        type: "success",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to upload photo. Please try again.";
      setFieldErrors((prev) => ({ ...prev, profileImage: message }));
      toast.add({
        title: "Upload failed",
        description: message,
        type: "error",
      });
    } finally {
      setUploadingImage(false);
    }
  }

  function validate(): RegisterErrors {
    const errors: RegisterErrors = {};

    if (name.trim().length < 2) {
      errors.name = "Please enter your full name (at least 2 characters).";
    }
    if (!isValidEmail(email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!passwordRules.isValid) {
      errors.password =
        "Password needs 6+ characters, 1 uppercase, and 1 lowercase letter.";
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }
    if (trimmedImage && !isValidHttpUrl(trimmedImage)) {
      errors.profileImage =
        "Please provide a valid http:// or https:// image URL.";
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (uploadingImage) {
      setFormError("Please wait for your profile photo to finish uploading.");
      return;
    }

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    const imageValue = trimmedImage || undefined;

    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: imageValue,
        profileImage: imageValue,
        role,
      });

      if (error) {
        const message =
          error.message || "Could not create your account. Please try again.";
        setFormError(message);
        toast.add({
          title: "Registration failed",
          description: message,
          type: "error",
        });
        setSubmitting(false);
        return;
      }

      if (role === "seller") {
        toast.add({
          title: "Seller account created!",
          description:
            "Your seller application is pending admin approval. You can browse and buy right away.",
          type: "success",
        });
      } else {
        toast.add({
          title: "Account created!",
          description: "Welcome to Bechedaw.com. Happy browsing!",
          type: "success",
        });
      }

      router.push("/");
      router.refresh();
    } catch {
      const message =
        "Unable to reach the authentication server. Please try again.";
      setFormError(message);
      toast.add({
        title: "Connection error",
        description: message,
        type: "error",
      });
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3.5">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/8 px-3 py-2 text-xs text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p className="leading-snug">{formError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        {/* Role choice */}
        <fieldset className="space-y-1.5">
          <legend className="text-xs font-semibold text-ink">
            How will you use Bechedaw.com?
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(
              [
                {
                  value: "user" as const,
                  title: "I want to Buy",
                  subtitle: "Browse, save & order safely",
                  icon: ShoppingBag,
                },
                {
                  value: "seller" as const,
                  title: "I want to Sell",
                  subtitle: "List items & reach local buyers",
                  icon: Store,
                },
              ] as const
            ).map(({ value, title, subtitle, icon: Icon }) => {
              const active = role === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  disabled={submitting}
                  onClick={() => setRole(value)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    active
                      ? "border-brand bg-brand-soft/65 shadow-sm ring-1 ring-brand/25"
                      : "border-border bg-surface-tinted/45 hover:border-brand/40 hover:bg-card",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                      active
                        ? "bg-brand text-brand-foreground"
                        : "bg-card text-muted-foreground ring-1 ring-border",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold text-ink sm:text-sm">
                        {title}
                      </span>
                      {active && (
                        <span className="flex size-4 items-center justify-center rounded-full bg-brand text-brand-foreground">
                          <Check className="size-2.5" />
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {subtitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {role === "seller" && (
            <div className="flex items-start gap-2 rounded-xl border border-brand/25 bg-brand-soft/45 px-3 py-2 text-[11px] leading-snug text-ink">
              <Info className="mt-0.5 size-3.5 shrink-0 text-brand" />
              <p>
                New seller accounts start as{" "}
                <span className="font-semibold">pending approval</span>. You can
                buy right away while we review your account for selling.
              </p>
            </div>
          )}
        </fieldset>

        {/* Name & Email */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label
              htmlFor="register-name"
              className="text-xs font-semibold text-ink"
            >
              Full Name
            </Label>
            <Input
              id="register-name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Tasnim Rahman"
              value={name}
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.name)}
              onChange={(event) => {
                setName(event.target.value);
                clearFieldError("name");
              }}
              className="h-10 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
            />
            {fieldErrors.name && (
              <p role="alert" className="text-[11px] text-destructive">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Label
              htmlFor="register-email"
              className="text-xs font-semibold text-ink"
            >
              Email Address
            </Label>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.email)}
              onChange={(event) => {
                setEmail(event.target.value);
                clearFieldError("email");
              }}
              className="h-10 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
            />
            {fieldErrors.email && (
              <p role="alert" className="text-[11px] text-destructive">
                {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label
              htmlFor="register-password"
              className="text-xs font-semibold text-ink"
            >
              Password
            </Label>
            <div className="relative">
              <Input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a password"
                value={password}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.password)}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearFieldError("password");
                }}
                className="h-10 rounded-xl bg-surface-tinted/45 pl-3.5 pr-11 focus-visible:bg-card"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p role="alert" className="text-[11px] text-destructive">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Label
              htmlFor="register-confirm-password"
              className="text-xs font-semibold text-ink"
            >
              Confirm Password
            </Label>
            <div className="relative">
              <Input
                id="register-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter password"
                value={confirmPassword}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  clearFieldError("confirmPassword");
                }}
                className="h-10 rounded-xl bg-surface-tinted/45 pl-3.5 pr-11 focus-visible:bg-card"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {showConfirmPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p role="alert" className="text-[11px] text-destructive">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        {/* Live password checklist */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { ok: passwordRules.minLength, label: "6+ characters" },
            { ok: passwordRules.hasUppercase, label: "1 uppercase letter" },
            { ok: passwordRules.hasLowercase, label: "1 lowercase letter" },
          ].map(({ ok, label }) => (
            <span
              key={label}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors",
                ok
                  ? "border-success/30 bg-success-soft text-success"
                  : "border-border bg-surface-tinted/60 text-muted-foreground",
              )}
            >
              <Check className={cn("size-3", ok ? "opacity-100" : "opacity-40")} />
              {label}
            </span>
          ))}
        </div>

        {/* Profile Image (optional) — single sleek row on sm+ */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label
              htmlFor="register-photo-url"
              className="text-xs font-semibold text-ink"
            >
              Profile Photo{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>
            <span className="text-[11px] text-muted-foreground">
              PNG/JPG/WEBP/GIF · max 5 MB
            </span>
          </div>

          <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-surface-tinted/40 p-2.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <Avatar className="size-10 shrink-0 ring-2 ring-card">
                {hasValidPreview && (
                  <AvatarImage
                    src={trimmedImage}
                    alt={name || "Profile preview"}
                  />
                )}
                <AvatarFallback className="bg-ink-soft text-xs font-semibold text-ink">
                  {getInitials(name)}
                </AvatarFallback>
              </Avatar>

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
                disabled={uploadingImage || submitting}
                onClick={() => fileInputRef.current?.click()}
                className="h-9 shrink-0 rounded-lg bg-card px-2.5 text-xs font-medium"
              >
                {uploadingImage ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Uploading…
                  </>
                ) : (
                  <>
                    <ImagePlus />
                    Upload
                  </>
                )}
              </Button>
              {profileImageUrl && !uploadingImage && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Clear profile photo"
                  onClick={() => {
                    setProfileImageUrl("");
                    clearFieldError("profileImage");
                  }}
                  className="size-9 shrink-0 rounded-lg text-muted-foreground hover:text-destructive"
                >
                  <X className="size-4" />
                </Button>
              )}
            </div>

            <Input
              id="register-photo-url"
              type="url"
              placeholder="Or paste image URL (https://...)"
              value={profileImageUrl}
              disabled={uploadingImage || submitting}
              aria-invalid={Boolean(fieldErrors.profileImage)}
              onChange={(event) => {
                setProfileImageUrl(event.target.value);
                clearFieldError("profileImage");
              }}
              className="h-9 min-w-0 flex-1 rounded-lg bg-card px-3 text-xs"
            />
          </div>

          {fieldErrors.profileImage && (
            <p role="alert" className="text-[11px] text-destructive">
              {fieldErrors.profileImage}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="brand"
          size="xl"
          disabled={submitting || uploadingImage}
          className="h-11 w-full text-sm font-semibold"
        >
          {submitting ? (
            <>
              <Loader2 className="animate-spin" />
              Creating account…
            </>
          ) : (
            <>
              <UserPlus />
              {role === "seller" ? "Create Seller Account" : "Create Account"}
            </>
          )}
        </Button>
      </form>

      <div className="relative flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Or continue with
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <GoogleAuthButton
        redirectTo="/"
        disabled={submitting || uploadingImage}
        onError={(message) => setFormError(message)}
      />
    </div>
  );
}
