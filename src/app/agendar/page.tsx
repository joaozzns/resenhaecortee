import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/components/marketing/Header";
import { BookingStepper } from "@/components/booking/BookingStepper";
import { getCatalog } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth/helpers";

export const metadata: Metadata = {
  title: "Agendar horário",
  description:
    "Escolha o serviço, o barbeiro e um horário livre na Resenha e Corte. Não precisa criar conta.",
};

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
