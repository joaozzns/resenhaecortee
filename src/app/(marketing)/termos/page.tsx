import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description:
    "Termos de uso do site e do agendamento online da Resenha e Corte.",
};

const UPDATED = "23 de setembro de 2026";

export default function TermosPage() {
  return (
    <div className="pt-32 md:pt-40 pb-24 md:pb-32">
      <div className="container-x">
        <header className="max-w-3xl mb-12 md:mb-16">
          <span className="eyebrow flex items-center gap-3">
            <span className="gold-rule" /> Termos de Uso
          </span>
          <h1 className="mt-5 text-4xl md:text-5xl xl:text-6xl">
            Termos de Uso
          </h1>
          <p className="mt-5 text-sm text-muted">
            Última atualização: {UPDATED}
          </p>
        </header>

        <article className="max-w-3xl space-y-8 text-foreground/80 leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              1. Sobre estes termos
            </h2>
            <p>
              Estes Termos regem o uso do site da {siteConfig.name} e do
              agendamento online. Ao utilizar o site ou marcar um horário, você
              concorda com as condições abaixo. Se não concordar, por favor não
              utilize o serviço.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              2. O serviço
            </h2>
            <p>
              O site permite conhecer os serviços da barbearia e reservar um
              horário com um dos profissionais. A confirmação do horário é feita
              pela barbearia e pode ser ajustada conforme a disponibilidade real
              da agenda.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              3. Conta e cadastro
            </h2>
            <p>
              Você pode agendar como visitante, informando apenas nome, telefone
              e e-mail, ou criar uma conta para acompanhar seus agendamentos,
              histórico e fidelidade. Você é responsável por manter seus dados
              corretos e por manter a confidencialidade da sua senha.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              4. Agendamentos, cancelamento e reagendamento
            </h2>
            <p>
              Ao reservar, mostramos apenas os horários realmente livres. Você
              pode cancelar ou reagendar pelo painel “Minha conta”, com
              antecedência razoável, para que o horário fique disponível a outro
              cliente. Faltas repetidas sem aviso podem levar à recusa de novas
              reservas.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              5. Preços e pagamento
            </h2>
            <p>
              Os valores exibidos são referência e o pagamento é feito
              presencialmente na barbearia, no atendimento. Preços e durações
              podem mudar sem aviso prévio; o valor válido é o informado no
              momento do atendimento.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              6. Uso adequado
            </h2>
            <p>
              Você concorda em fornecer informações verdadeiras e a não usar o
              site para fins ilícitos, para prejudicar terceiros ou para tentar
              burlar a agenda. Podemos suspender o acesso em caso de abuso.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              7. Alterações
            </h2>
            <p>
              Podemos atualizar estes Termos a qualquer momento. A versão
              vigente é sempre a publicada nesta página, com a data de
              atualização acima.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl text-foreground">
              8. Contato
            </h2>
            <p>
              Dúvidas sobre estes Termos? Fale com a gente pelo WhatsApp{" "}
              {siteConfig.phoneDisplay}, pelo e-mail {siteConfig.email} ou pela{" "}
              <Link href="/contato" className="text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent">
                página de contato
              </Link>
              . {siteConfig.name}, {siteConfig.address.full}.
            </p>
          </section>

          <p className="pt-4 text-sm text-muted">
            Veja também nossa{" "}
            <Link href="/privacidade" className="text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent">
              Política de Privacidade
            </Link>
            .
          </p>
        </article>
      </div>
    </div>
  );
}
