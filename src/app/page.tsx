import { CtaSection } from "@/components/landing/cta-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { PrivacySection } from "@/components/landing/privacy-section";
import { TemplateShowcase } from "@/components/landing/template-showcase";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TemplateShowcase />
      <FeaturesSection />
      <HowItWorksSection />
      <PrivacySection />
      <CtaSection />
    </>
  );
}