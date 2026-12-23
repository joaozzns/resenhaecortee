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
      <div className="container-x pt-32 md:pt-44 pb-20 md:pb-28 grid lg:grid-cols-12 gap-12 lg:gap-16">
        <header className="lg:col-span-6">
          <h1 className="text-5xl md:text-8xl font-extrabold leading-[0.95] tracking-[-0.045em]">
            Fale com a gente
          </h1>
          <p className="mt-6 max-w-[44ch] text-lg text-foreground/80 leading-relaxed">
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
