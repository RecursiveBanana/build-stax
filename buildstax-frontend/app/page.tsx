"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { DashboardSection } from "@/components/sections/DashboardSection";
import { WhyUsSection } from "@/components/sections/WhyUsSection";
import { AudienceSection } from "@/components/sections/AudienceSection";
import { TrustSection } from "@/components/sections/TrustSection";
import { TestimonialSection } from "@/components/sections/TestimonialSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { CTASection } from "@/components/sections/CTASection";
import { ContactSection } from "@/components/sections/ContactSection";
import { NewsletterSection } from "@/components/sections/NewsletterSection";
import { BlogSection } from "@/components/sections/BlogSection";
import { WhatsAppButton } from "@/components/WhatsAppButton";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <ServicesSection />
        <ProcessSection />
        <DashboardSection />
        <WhyUsSection />
        <AudienceSection />
        <TrustSection />
        <TestimonialSection />
        <FAQSection />

        <CTASection />
        <ContactSection />

      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
