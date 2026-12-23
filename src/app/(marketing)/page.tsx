import { Hero } from "@/components/marketing/Hero";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { GallerySection } from "@/components/marketing/GallerySection";
import { TeamSection } from "@/components/marketing/TeamSection";
import { VisitSection } from "@/components/marketing/VisitSection";
import { ClosingBand } from "@/components/marketing/ClosingBand";
import { getCatalog } from "@/lib/catalog";
import { siteConfig } from "@/lib/site";

// JSON-LD para SEO local (LocalBusiness).
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BarberShop",
  name: siteConfig.name,
  description: siteConfig.description,
  url: siteConfig.url,
  telephone: siteConfig.phone,
  image: `${siteConfig.url}/og.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: siteConfig.address.street,
    addressLocality: siteConfig.address.city,
    addressRegion: siteConfig.address.state,
    addressCountry: "BR",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
      ],
      opens: "08:00",
      closes: "20:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Saturday",
      opens: "07:00",
      closes: "16:00",
    },
  ],
  sameAs: [siteConfig.social.instagram, siteConfig.social.facebook],
  priceRange: "$$",
};

export default async function HomePage() {
  const { services, barbers } = await getCatalog();
  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero services={services} />
      <ServicesSection services={services} />
      <GallerySection services={services} />
      <TeamSection barbers={barbers} services={services} />
      <VisitSection />
      <ClosingBand />
    </>
  );
}
