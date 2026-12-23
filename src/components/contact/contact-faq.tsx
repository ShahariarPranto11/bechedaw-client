"use client";

import { SectionHeader } from "@/components/shared/section-header";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "How do I become a verified seller on Bechedaw.com?",
    answer:
      "You can select “I want to Sell” during registration or submit a seller upgrade application from the Become a Seller page with your business name, description, and NID/document. Once an admin approves your application, you gain full access to listing creation and the seller dashboard.",
  },
  {
    question: "Why do new listings show as “pending” before going live?",
    answer:
      "Every listing goes through admin moderation before becoming publicly searchable. This protects buyers from spam, duplicate posts, or inaccurate details and keeps the marketplace trustworthy.",
  },
  {
    question: "How are online payments kept safe?",
    answer:
      "Payments are processed through Stripe or SSLCommerz and verified server-side before creating a unique transaction record. The backend always reads the authoritative price directly from the database and blocks duplicate payments.",
  },
  {
    question: "When can I leave a review for a seller?",
    answer:
      "After the seller marks your order as shipped and you confirm delivery in your dashboard, you can submit one rating and review for that delivered order. Duplicate reviews are blocked automatically.",
  },
  {
    question: "What can Bechedaw Assistant help me find?",
    answer:
      "Bechedaw Assistant helps you discover real listings using natural language queries (for example, “used iPhone under 30,000 BDT in Dhaka”), explains conditions and buying steps, and never invents fake listings, prices, or availability.",
  },
  {
    question: "How do I report a suspicious listing or request a refund?",
    answer:
      "Use the contact form above with the “Report a Listing” or “Order & Payment” topic and include your order ID or listing title. Our admin team reviews disputes, handles refunds, and suspends policy-violating accounts.",
  },
] as const;

export function ContactFaq() {
  return (
    <section className="bg-band-luminous border-y border-ink/[0.08] py-16 sm:py-20">
      <div className="container-page">
        <SectionHeader
          align="center"
          eyebrow="Quick Answers"
          title="Frequently asked questions"
          description="Find instant answers about seller verification, moderated listings, payments, and reviews."
        />

        <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-ink/[0.08] bg-card p-3 shadow-surface ring-1 ring-ink/[0.04] sm:p-5">
          <Accordion defaultValue={["faq-0"]}>
            {faqs.map((item, index) => (
              <AccordionItem
                key={item.question}
                value={`faq-${index}`}
                className="border-border/80 px-2 sm:px-3"
              >
                <AccordionTrigger className="py-4 font-heading text-[0.95rem] font-semibold text-ink hover:text-brand hover:no-underline sm:text-base">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  <p className="pb-2">{item.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
