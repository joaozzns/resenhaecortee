import type { Metadata } from "next";
import { PriceBoard } from "@/components/marketing/PriceBoard";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Serviços e preços",
  description:
    "Tabela de preços da Resenha e Corte, em Itabira: corte, barba, sobrancelha, luzes, nevou e mais. Some os serviços e marque pelo site.",
};

export default async function ServicosPage() {
  const { services } = await getCatalog();
  return (
    <div className="container-x pt-32 md:pt-44 pb-24 md:pb-32">
      <h1 className="text-5xl md:text-8xl font-extrabold leading-[0.95] tracking-[-0.045em]">
        Tabela de preços
      </h1>
      <p className="mt-5 mb-12 md:mb-16 max-w-[52ch] text-lg text-foreground/80">
        Marque um ou mais serviços e siga direto para os horários livres.
      </p>
      <PriceBoard services={services} />
    </div>
  );
}
