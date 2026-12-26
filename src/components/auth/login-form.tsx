"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, LogIn } from "lucide-react";

import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useCurrentUser } from "@/hooks/use-current-user";
import { authClient } from "@/lib/auth-client";
import { getSafeCallbackUrl, isValidEmail } from "@/lib/auth-validation";

interface LoginErrors {
  email?: string;
  password?: string;
}

export function LoginFormSkeleton() {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-12 w-full rounded-xl" />
      <Skeleton className="h-12 w-full rounded-xl" />
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isPending } = useCurrentUser();

  const safeCallbackUrl = getSafeCallbackUrl(
    searchParams.get("callbackUrl"),
    "/",
  );
  const oauthError = searchParams.get("error");
  const initialError =
    oauthError === "oauth"
      ? "Google sign-in could not be completed. Please try again or use your email."
      : oauthError
        ? "Sign-in failed. Please try again."
        : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(initialError);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isPending && user) {
      router.replace(safeCallbackUrl);
    }
  }, [isPending, user, router, safeCallbackUrl]);

  if (isPending || user) {
    return <LoginFormSkeleton />;
  }

  function validate(): LoginErrors {
    const errors: LoginErrors = {};
    if (!isValidEmail(email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!password) {
      errors.password = "Please enter your password.";
    }
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe,
      });

      if (error) {
        const message =
          error.message || "Invalid email or password. Please try again.";
        setFormError(message);
        toast.add({
          title: "Login failed",
          description: message,
          type: "error",
        });
        setSubmitting(false);
        return;
      }

      const firstName = data?.user?.name?.split(" ")[0] || "back";
      toast.add({
        title: `Welcome ${firstName}!`,
        description: "You are now signed in to Bechedaw.com.",
        type: "success",
      });

      router.push(safeCallbackUrl);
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
    <div className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-xs text-destructive sm:text-sm"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p className="leading-snug">{formError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="login-email" className="text-xs font-semibold text-ink">
            Email Address
          </Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.email)}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
              if (formError) setFormError(null);
            }}
            className="h-10 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
          {fieldErrors.email && (
            <p role="alert" className="text-xs text-destructive">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="login-password"
            className="text-xs font-semibold text-ink"
          >
            Password
          </Label>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.password)}
              onChange={(event) => {
                setPassword(event.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
                if (formError) setFormError(null);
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
            <p role="alert" className="text-xs text-destructive">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <label
            htmlFor="login-remember"
            className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground select-none"
          >
            <Checkbox
              id="login-remember"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked === true)}
              disabled={submitting}
            />
            <span>Remember me</span>
          </label>
          <span className="text-xs text-muted-foreground">
            Protected by Better Auth
          </span>
        </div>

        <Button
          type="submit"
          variant="brand"
          size="xl"
          disabled={submitting}
          className="h-11 w-full text-sm font-semibold"
        >
          {submitting ? (
            <>
              <Loader2 className="animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              <LogIn />
              Sign In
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
        redirectTo={safeCallbackUrl}
        disabled={submitting}
        onError={(message) => setFormError(message)}
      />
    </div>
  );
}
