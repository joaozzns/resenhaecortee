import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description:
    "Como a Resenha e Corte coleta, usa e protege seus dados pessoais.",
};

const UPDATED = "23 de setembro de 2026";

export default function PrivacidadePage() {
  return (
    <div className="pt-32 md:pt-40 pb-24 md:pb-32">
      <div className="container-x">
        <header className="max-w-3xl mb-12 md:mb-16">
          <span className="eyebrow flex items-center gap-3">
            <span className="gold-rule" /> Privacidade
          </span>
          <h1 className="mt-5 text-4xl md:text-5xl xl:text-6xl">
            Política de Privacidade
          </h1>
          <p className="mt-5 text-sm text-muted">
            Última atualização: {UPDATED}
          </p>
        </header>

        <article className="max-w-3xl space-y-8 text-foreground/80 leading-relaxed">
          <section className="space-y-3">
            <p>
              A {siteConfig.name} respeita a sua privacidade. Esta política
              explica, de forma simples, quais dados coletamos, para que os
              usamos e quais são os seus direitos, em linha com a Lei Geral de
              Proteção de Dados (LGPD).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              1. Dados que coletamos
            </h2>
            <p>
              Coletamos apenas o necessário para agendar e atender você:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Nome, telefone e e-mail informados no agendamento;</li>
              <li>
                Dados dos seus agendamentos (serviços, barbeiro, data e horário);
              </li>
              <li>
                Se criar conta, seus dados de acesso e histórico de atendimentos.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              2. Como usamos seus dados
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Registrar e confirmar seus agendamentos;</li>
              <li>Entrar em contato sobre um horário (inclusive por WhatsApp);</li>
              <li>Melhorar o atendimento e organizar a agenda da equipe.</li>
            </ul>
            <p>Não enviamos propaganda sem que você queira.</p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              3. Compartilhamento
            </h2>
            <p>
              Não vendemos seus dados. Eles são usados apenas pela {siteConfig.name}{" "}
              e por provedores que nos ajudam a operar o site (hospedagem e banco
              de dados), que tratam os dados em nosso nome e sob nossas
              instruções.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              4. Armazenamento e segurança
            </h2>
            <p>
              Guardamos seus dados enquanto forem necessários para o atendimento
              e obrigações legais, adotando medidas razoáveis de segurança para
              protegê-los contra acesso não autorizado.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              5. Seus direitos
            </h2>
            <p>
              Você pode solicitar acesso, correção ou exclusão dos seus dados, e
              retirar seu consentimento a qualquer momento. Basta falar com a
              gente pelos contatos abaixo.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              6. Cookies
            </h2>
            <p>
              Usamos cookies essenciais para manter você conectado à sua conta e
              para o funcionamento do site. Eles não são usados para publicidade.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              7. Contato
            </h2>
            <p>
              Para exercer seus direitos ou tirar dúvidas sobre esta política,
              fale com a {siteConfig.name} pelo WhatsApp {siteConfig.phoneDisplay},
              pelo e-mail {siteConfig.email} ou pela{" "}
              <Link href="/contato" className="text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent">
                página de contato
              </Link>
              .
            </p>
          </section>

          <p className="pt-4 text-sm text-muted">
            Veja também nossos{" "}
            <Link href="/termos" className="text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent">
              Termos de Uso
            </Link>
            .
          </p>
        </article>
      </div>
    </div>
  );
}
