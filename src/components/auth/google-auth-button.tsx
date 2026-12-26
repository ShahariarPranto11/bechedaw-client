"use client";

import { useState } from "react";
import { cn } from "cn";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

interface GoogleAuthButtonProps {
  redirectTo?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  onError?: (message: string) => void;
}

function GoogleMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4.5 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

export function GoogleAuthButton({
  redirectTo = "/",
  label = "Continue with Google",
  disabled = false,
  className,
  onError,
}: GoogleAuthButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleGoogleAuth() {
    setLoading(true);
    try {
      const origin = window.location.origin;
      const target = redirectTo.startsWith("/") ? redirectTo : "/";
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${origin}${target}`,
        errorCallbackURL: `${origin}/login?error=oauth`,
      });

      if (error) {
        const message =
          error.message ||
          "Could not start Google sign-in. Please try again.";
        onError?.(message);
        toast.add({
          title: "Google sign-in failed",
          description: message,
          type: "error",
        });
        setLoading(false);
      }
    } catch {
      const message = "Could not connect to Google sign-in. Please try again.";
      onError?.(message);
      toast.add({
        title: "Google sign-in failed",
        description: message,
        type: "error",
      });
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="xl"
      disabled={disabled || loading}
      onClick={handleGoogleAuth}
      className={cn(
        "h-11 w-full rounded-xl border-border bg-card text-sm font-semibold text-ink hover:border-ink/25 hover:bg-surface-tinted/70",
        className,
      )}
    >
      {loading ? (
        <>
          <Loader2 className="animate-spin" />
          Connecting to Google…
        </>
      ) : (
        <>
          <GoogleMark />
          {label}
        </>
      )}
    </Button>
  );
}
