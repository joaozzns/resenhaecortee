import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/marketing/Header";
import { Footer } from "@/components/marketing/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex-1 container-x pt-36 md:pt-48 pb-24 md:pb-32">
        <h1 className="text-5xl md:text-8xl font-extrabold leading-[0.95] tracking-[-0.045em]">
          Página não encontrada
        </h1>
        <p className="mt-6 max-w-[44ch] text-lg text-foreground/80">
          O endereço mudou ou foi digitado errado. Daqui você volta ao início ou
          já marca seu horário.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/agendar">Agendar horário</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">Voltar ao início</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </>
  );
}
