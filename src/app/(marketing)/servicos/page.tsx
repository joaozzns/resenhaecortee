import { PriceBoard } from "@/components/marketing/PriceBoard";
import { getCatalog } from "@/lib/catalog";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd, businessLd, pageMeta } from "@/lib/seo";
import { formatBRL } from "@/lib/utils";

/** Preços na descrição vêm do painel, para o Google nunca mostrar valor velho. */
export async function generateMetadata() {
  const { services } = await getCatalog();
  const top = services
    .filter((s) => /^(corte|barba|sobrancelha)$/i.test(s.name.trim()))
    .map((s) => `${s.name.trim().toLowerCase()} ${formatBRL(s.price_cents)}`);
  return pageMeta({
    title: "Preços de corte e barba em Itabira",
    description: `Tabela de preços da barbearia Resenha e Corte, em Itabira${
      top.length > 0 ? `: ${top.join(", ")}` : ""
    } e mais. Some os serviços e marque pelo site.`,
    path: "/servicos",
  });
}

export default async function ServicosPage() {
  const { services, barbers } = await getCatalog();
  return (
    <div className="container-x pt-28 md:pt-36 pb-14 md:pb-20">
      <JsonLd
        graph={[
          businessLd(services, barbers),
          breadcrumbLd("Serviços e preços", "/servicos"),
        ]}
      />
      <h1 className="text-5xl md:text-8xl font-bold leading-[0.95] tracking-[-0.02em]">
        Tabela de preços
      </h1>
      <p className="mt-4 mb-8 md:mb-12 max-w-[52ch] text-lg text-foreground/80">
        Corte, barba e química em Itabira. Marque um ou mais serviços e siga direto para os horários livres.
      </p>
      <PriceBoard services={services} />
    </div>
  );
}
