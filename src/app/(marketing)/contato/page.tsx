import type { Metadata } from "next";
import { ContactForm } from "@/components/marketing/ContactForm";
import { VisitSection } from "@/components/marketing/VisitSection";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contato",
  description:
    "Fale com a Resenha e Corte pelo WhatsApp, veja o endereço e o horário de funcionamento em Itabira.",
};

export default function ContatoPage() {
  return (
    <>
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
    </>
  );
}
