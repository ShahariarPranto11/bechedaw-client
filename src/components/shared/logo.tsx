import Link from "next/link";
import { cn } from "cn";

interface LogoProps {
  className?: string;
  /** Use on dark backgrounds (e.g. footer). */
  inverted?: boolean;
  showText?: boolean;
}

export function LogoMark({
  className,
  inverted,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const bgClass = inverted ? "fill-white" : "fill-ink";
  const glyphClass = inverted ? "fill-ink" : "fill-background";

  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={cn("size-9 shrink-0", className)}
    >
      <rect width="40" height="40" rx="11" className={bgClass} />
      {/* Stylised "b" */}
      <rect
        x="11.5"
        y="8.5"
        width="4.2"
        height="23"
        rx="2.1"
        className={glyphClass}
      />
      <path
        fillRule="evenodd"
        d="M21 15.8a7.7 7.7 0 1 1 0 15.4 7.7 7.7 0 0 1 0-15.4Zm0 4a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4Z"
        className={glyphClass}
      />
      <circle cx="29.5" cy="11" r="3.2" className="fill-brand" />
    </svg>
  );
}

export function Logo({ className, inverted, showText = true }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="Bechedaw.com home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <LogoMark
        inverted={inverted}
        className="transition-transform duration-300 group-hover:-rotate-6"
      />
      {showText && (
        <span
          className={cn(
            "font-heading text-xl font-bold tracking-tight",
            inverted ? "text-white" : "text-ink"
          )}
        >
          Bechedaw<span className="text-brand">.</span>
        </span>
      )}
    </Link>
  );
}
