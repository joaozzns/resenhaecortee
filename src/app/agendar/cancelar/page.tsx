import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/marketing/Header";
import { Footer } from "@/components/marketing/Footer";
import { createAdminClient } from "@/lib/supabase/server";
import { fmtBRT } from "@/lib/date";
import { whatsappHref } from "@/lib/site";
import { cancelByToken } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Cancelar horário",
  robots: { index: false },
};

export default async function CancelByTokenPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; erro?: string }>;
}) {
  const sp = await searchParams;
  const token = (typeof sp.token === "string" ? sp.token : "").trim();

  const { data: appt } = token
    ? await createAdminClient()
        .from("appointments")
        .select("starts_at, status, client_name")
        .eq("cancel_token", token)
        .maybeSingle()
    : { data: null };

  const when = appt
    ? `${fmtBRT(appt.starts_at, "EEEE, d 'de' MMMM")}, às ${fmtBRT(appt.starts_at, "HH:mm")}`
    : null;
  const active =
    !!appt &&
    ["pending", "confirmed"].includes(appt.status) &&
    new Date(appt.starts_at) > new Date();

  const title = !appt
    ? "Não achei esse horário"
    : appt.status === "cancelled"
      ? "Horário cancelado"
      : active
        ? "Cancelar este horário?"
        : "Esse horário já passou";

  return (
    <>
      <Header />
      <main className="flex-1 pt-28 md:pt-36 pb-14 md:pb-20">
        <div className="container-x">
          <h1 className="max-w-3xl text-4xl md:text-6xl font-bold tracking-[-0.02em]">
            {title}
          </h1>
          <p className="mt-5 max-w-[52ch] text-lg text-foreground/80">
            {appt ? (
              <>
                {appt.client_name}, {when}.
              </>
            ) : (
              "O link parece incompleto. Abra de novo o que você guardou ou chame a gente no WhatsApp."
            )}
          </p>
          {sp.erro && active && (
            <p role="alert" className="mt-5 text-[#E58A73]">
              Não deu para cancelar agora. Tente de novo.
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            {active ? (
              <>
                <form action={cancelByToken}>
                  <input type="hidden" name="token" value={token} />
                  <Button type="submit" size="lg">
                    Cancelar horário
                  </Button>
                </form>
                <Button asChild size="lg" variant="outline">
                  <Link href="/">Manter horário</Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild size="lg">
                  <Link href="/agendar">Agendar outro horário</Link>
                </Button>
                {!appt && (
                  <Button asChild size="lg" variant="outline">
                    <a href={whatsappHref()} target="_blank" rel="noreferrer noopener">
                      Chamar no WhatsApp
                    </a>
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
