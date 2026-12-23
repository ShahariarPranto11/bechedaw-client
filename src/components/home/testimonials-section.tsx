"use client";

import { useEffect, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { cn } from "cn";
import { BadgeCheck, Star } from "lucide-react";

import { SectionHeader } from "@/components/shared/section-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { PREVIEW_TESTIMONIALS } from "@/data/preview-home";
import { fetchTestimonials, getApiBaseUrl } from "@/lib/api";
import type { Testimonial } from "@/types/review";

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function TestimonialsSection() {
  const apiBaseUrl = getApiBaseUrl();
  const [status, setStatus] = useState<"loading" | "ready">(
    apiBaseUrl ? "loading" : "ready"
  );
  const [testimonials, setTestimonials] = useState<Testimonial[]>(
    apiBaseUrl ? [] : PREVIEW_TESTIMONIALS
  );

  useEffect(() => {
    if (!apiBaseUrl) return;

    const controller = new AbortController();

    fetchTestimonials(controller.signal)
      .then((data) => {
        setTestimonials(data);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setTestimonials([]);
        setStatus("ready");
      });

    return () => controller.abort();
  }, [apiBaseUrl]);

  if (status === "ready" && testimonials.length === 0) {
    return null;
  }

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden pt-16 sm:pt-20 lg:pt-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-12 -z-10 size-80 rounded-full bg-cool-glow/22 blur-3xl"
        />
        <div className="container-page">
          <SectionHeader
            align="center"
            eyebrow="Community Stories"
            title="Trusted by buyers & sellers"
            description="Real feedback from verified delivered orders across Bechedaw.com."
          />

          <div className="mt-10 sm:mt-12">
            {status === "loading" ? (
              <div
                aria-busy="true"
                aria-label="Loading testimonials"
                className="grid grid-cols-1 gap-6 md:grid-cols-3"
              >
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-surface ring-1 ring-ink/[0.04]"
                  >
                    <Skeleton className="h-4 w-24 rounded-md" />
                    <Skeleton className="mt-4 h-3.5 w-full rounded-md" />
                    <Skeleton className="mt-2 h-3.5 w-11/12 rounded-md" />
                    <Skeleton className="mt-2 h-3.5 w-3/4 rounded-md" />
                    <div className="mt-auto flex items-center gap-3 pt-6">
                      <Skeleton className="size-10 rounded-full" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-3.5 w-28 rounded-md" />
                        <Skeleton className="h-3 w-20 rounded-md" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {testimonials.map((item, index) => {
                  const rating = Math.max(1, Math.min(5, Math.round(item.rating)));
                  return (
                    <motion.article
                      key={item._id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.45,
                        delay: index * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-surface ring-1 ring-ink/[0.04] transition-all duration-300 hover:border-foreground/15 hover:shadow-elevated"
                    >
                      <div
                        className="flex items-center gap-1"
                        aria-label={`Rated ${rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, starIndex) => (
                          <Star
                            key={starIndex}
                            className={cn(
                              "size-4",
                              starIndex < rating
                                ? "fill-brand text-brand"
                                : "text-border"
                            )}
                          />
                        ))}
                      </div>

                      <blockquote className="mb-4 mt-4 text-sm leading-relaxed text-foreground sm:text-[0.95rem]">
                        &ldquo;{item.comment}&rdquo;
                      </blockquote>

                      {item.listingTitle && (
                        <p className="mb-5 inline-flex w-fit items-center gap-1.5 rounded-md bg-success-soft px-2.5 py-1 text-[11px] font-semibold text-success">
                          <BadgeCheck className="size-3.5" />
                          Verified order · {item.listingTitle}
                        </p>
                      )}

                      <div className="mt-auto flex items-center gap-3 border-t border-border/80 pt-4">
                        <Avatar className="size-10">
                          {item.reviewerImage && (
                            <AvatarImage
                              src={item.reviewerImage}
                              alt={item.reviewerName}
                            />
                          )}
                          <AvatarFallback className="bg-ink-soft text-xs font-semibold text-ink">
                            {getInitials(item.reviewerName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">
                            {item.reviewerName}
                          </p>
                          {item.reviewerLocation && (
                            <p className="truncate text-xs text-muted-foreground">
                              {item.reviewerLocation}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
