import { ContactForm } from "@/components/marketing/ContactForm";
import { VisitSection } from "@/components/marketing/VisitSection";
import { siteConfig } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { FaqSection } from "@/components/marketing/FaqSection";
import { getCatalog } from "@/lib/catalog";
import { breadcrumbLd, businessLd, faqLd, getFaqs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Endereço, horário e WhatsApp",
  description:
    "Barbearia Resenha e Corte: Rua João Rodrigues Bragança, 33, Itabira, MG. Segunda a sexta das 8h às 20h, sábado das 7h às 16h. WhatsApp (31) 9 8784-0324.",
  path: "/contato",
});

export default async function ContatoPage() {
  const { services, barbers } = await getCatalog();
  const faqs = getFaqs(services);
  return (
    <>
      <JsonLd
        graph={[
          businessLd(services, barbers),
          faqLd(faqs),
          breadcrumbLd("Contato", "/contato"),
        ]}
      />
      <div className="container-x pt-28 md:pt-36 pb-14 md:pb-20 grid lg:grid-cols-12 gap-8 lg:gap-16">
        <header className="lg:col-span-6">
          <h1 className="text-5xl md:text-8xl font-bold leading-[0.95] text-balance tracking-[-0.02em]">
            Fale com a gente
          </h1>
          <p className="mt-4 md:mt-5 max-w-[44ch] text-lg text-foreground/80 leading-relaxed">
            Escreva sua dúvida e a mensagem abre pronta no WhatsApp. Se
            preferir ligar, o número é{" "}
            <a
              href={`tel:${siteConfig.phone}`}
              className="whitespace-nowrap text-accent underline underline-offset-4 decoration-accent/40"
            >
              {siteConfig.phoneDisplay}
            </a>
            .
          </p>
        </header>
        <div className="lg:col-span-6 lg:pt-3">
          <ContactForm />
        </div>
      </div>
      <VisitSection />
      <FaqSection faqs={faqs} />
    </>
  );
}
