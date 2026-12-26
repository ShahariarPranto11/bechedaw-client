import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist_Mono, Manrope } from "next/font/google";
import { BechedawAssistant } from "@/components/ai/bechedaw-assistant";
import { Toaster } from "@/components/ui/toast";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Bechedaw.com — Community Marketplace for Pre-Owned Goods",
    template: "%s | Bechedaw.com",
  },
  description:
    "Buy and sell pre-owned goods with verified sellers, moderated listings, secure payments and an AI shopping assistant.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${bricolage.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="bg-page-canvas flex min-h-full flex-col text-foreground selection:bg-brand/15 selection:text-ink">
        <Toaster>
          {children}
          <BechedawAssistant />
        </Toaster>
      </body>
    </html>
  );
}
