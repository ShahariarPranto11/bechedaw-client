import { FeaturedListingsSection } from "@/components/home/featured-listings-section";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { PopularCategoriesSection } from "@/components/home/popular-categories-section";
import { SellCtaSection } from "@/components/home/sell-cta-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { WhyChooseSection } from "@/components/home/why-choose-section";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <PopularCategoriesSection />
      <FeaturedListingsSection />
      <HowItWorksSection />
      <WhyChooseSection />
      <TestimonialsSection />
      <SellCtaSection />
    </>
  );
}
