import { getApiBaseUrl } from "@/lib/api";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);
export const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;

export interface PasswordRuleStatus {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  isValid: boolean;
}

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

export function checkPasswordRules(password: string): PasswordRuleStatus {
  const minLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  return {
    minLength,
    hasUppercase,
    hasLowercase,
    isValid: minLength && hasUppercase && hasLowercase,
  };
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function getSafeCallbackUrl(
  raw: string | null | undefined,
  fallback = "/",
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read the selected image file."));
      }
    };
    reader.onerror = () => {
      reject(new Error("Could not read the selected image file."));
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadProfileImage(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Please select a PNG, JPG, WEBP, or GIF image.");
  }

  if (file.size > MAX_PROFILE_IMAGE_BYTES) {
    throw new Error("Image size must be 5 MB or less.");
  }

  const configuredUrl = getApiBaseUrl();
  if (!configuredUrl) {
    throw new Error("Backend API URL is not configured.");
  }

  const baseUrl = typeof window !== "undefined" ? "" : configuredUrl;
  const dataUrl = await readFileAsDataUrl(file);
  const response = await fetch(`${baseUrl}/api/upload/image`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      image: dataUrl,
      name: file.name,
    }),
  });

  const payload = (await response.json().catch(() => null)) as {
    success?: boolean;
    url?: string;
    message?: string;
  } | null;

  if (!response.ok || !payload?.success || !payload.url) {
    throw new Error(
      payload?.message || "Failed to upload photo. Please try again.",
    );
  }

  return payload.url;
}
