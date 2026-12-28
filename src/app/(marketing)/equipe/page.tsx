import { BarberCard } from "@/components/marketing/BarberCard";
import { InstagramIcon } from "@/components/marketing/social-icons";
import { findCut } from "@/lib/booking/services";
import { getCatalog } from "@/lib/catalog";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd, businessLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Barbeiros em Itabira",
  description:
    "Conheça os barbeiros da Resenha e Corte, em Itabira, veja os próximos horários livres de cada um e marque pelo site.",
  path: "/equipe",
});

export default async function EquipePage() {
  const { services, barbers } = await getCatalog();
  return (
    <div className="container-x pt-28 md:pt-36 pb-14 md:pb-20">
      <JsonLd
        graph={[businessLd(services, barbers), breadcrumbLd("Equipe", "/equipe")]}
      />
      <h1 className="text-5xl md:text-8xl font-bold leading-[0.95] tracking-[-0.02em]">
        Quem te atende
      </h1>
      <p className="mt-4 mb-8 md:mb-12 max-w-[52ch] text-lg text-foreground/80">
        Escolha seu barbeiro e toque em um horário para marcar.
      </p>
      <div className="grid lg:grid-cols-2 gap-12">
        {barbers.map((b, i) => (
          <BarberCard key={b.id} barber={b} cut={findCut(services)} priority={i === 0} heading="h2">
            {b.specialties.length > 0 && (
              <p className="mt-2 text-foreground/75">{b.specialties.join(", ")}</p>
            )}
            {b.instagram && (
              <a
                href={b.instagram}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-3 inline-flex items-center gap-2 py-1 text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent underline-offset-4"
              >
                <InstagramIcon className="h-4 w-4" /> Instagram
              </a>
            )}
          </BarberCard>
        ))}
      </div>
    </div>
  );
}
