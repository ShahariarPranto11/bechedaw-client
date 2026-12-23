import type { Metadata } from "next";

import { AboutContent } from "@/components/about/about-content";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how Bechedaw.com brings verified sellers, moderated listings, secure payments, and AI-guided discovery to pre-owned community commerce.",
};

export default function AboutPage() {
  return <AboutContent />;
}
