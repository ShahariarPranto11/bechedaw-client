import Link from "next/link";
import { cn } from "cn";
import { ArrowRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    href: string;
  };
  align?: "left" | "center";
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  className,
}: SectionHeaderProps) {
  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        isCentered
          ? "mx-auto max-w-2xl items-center text-center"
          : "sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className={cn(isCentered ? "space-y-3" : "max-w-2xl space-y-2.5")}>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
          {eyebrow}
        </p>
        <h2 className="font-heading text-2xl font-bold leading-[1.12] tracking-[-0.025em] text-ink sm:text-3xl lg:text-[2.15rem]">
          {title}
        </h2>
        {description && (
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
      </div>

      {action && !isCentered && (
        <Link
          href={action.href}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "group h-10 w-fit shrink-0 gap-1.5 rounded-xl px-4 text-[13.5px] font-semibold text-ink shadow-[0_1px_2px_rgb(18_22_48/0.03)]"
          )}
        >
          {action.label}
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
