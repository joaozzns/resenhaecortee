import { Hero } from "@/components/marketing/Hero";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { GallerySection } from "@/components/marketing/GallerySection";
import { TeamSection } from "@/components/marketing/TeamSection";
import { VisitSection } from "@/components/marketing/VisitSection";
import { ClosingBand } from "@/components/marketing/ClosingBand";
import { getCatalog } from "@/lib/catalog";
import { JsonLd } from "@/components/JsonLd";
import { businessLd, pageMeta, websiteLd } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Barbearia em Itabira, corte e barba | Resenha e Corte",
  description:
    "Barbearia em Itabira, MG. Corte, barba, sobrancelha, luzes e nevou. Veja os preços e os horários livres e marque pelo site, sem criar conta.",
  path: "/",
  absolute: true,
});

export default async function HomePage() {
  const { services, barbers } = await getCatalog();
  return (
    <>
      <JsonLd graph={[websiteLd, businessLd(services, barbers)]} />
      <Hero services={services} />
      <ServicesSection services={services} />
      <GallerySection services={services} />
      <TeamSection barbers={barbers} services={services} />
      <VisitSection />
      <ClosingBand />
    </>
  );
}
