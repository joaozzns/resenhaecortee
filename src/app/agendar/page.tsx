import { Suspense } from "react";
import { Header } from "@/components/marketing/Header";
import { BookingStepper } from "@/components/booking/BookingStepper";
import { getCatalog } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth/helpers";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Agendar corte em Itabira",
  description:
    "Escolha o serviço, o barbeiro e um horário livre na Resenha e Corte, barbearia em Itabira. Não precisa criar conta.",
  path: "/agendar",
});

export const dynamic = "force-dynamic";

// Sem rodapé de propósito: o fluxo termina na confirmação, sem distração.
export default async function AgendarPage() {
  const [{ services, barbers }, user] = await Promise.all([
    getCatalog(),
    getCurrentUser(),
  ]);

  return (
    <>
      <Header />
      <main className="flex-1 pt-24 md:pt-32 pb-8">
        <div className="container-x">
          <Suspense
            fallback={<div className="text-muted">Carregando agendamento…</div>}
          >
            <BookingStepper services={services} barbers={barbers} user={user} />
          </Suspense>
        </div>
      </main>
    </>
  );
}
