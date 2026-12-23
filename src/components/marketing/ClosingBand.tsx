import Link from "next/link";

/** Última chamada da home: a faixa inteira é o link. */
export function ClosingBand() {
  return (
    <Link
      href="/agendar"
      className="group block overflow-hidden bg-accent text-background focus-visible:outline-offset-[-6px] focus-visible:outline-background"
    >
      <span aria-hidden className="pole pole-x block h-4 [--s:14px]" />
      <span className="container-x block pt-10 pb-12 md:pt-14 md:pb-20">
        <span className="block font-extrabold text-[clamp(3.25rem,13.2vw,13.5rem)] leading-[0.88] tracking-[-0.05em]">
          Bora cortar?
        </span>
        <span className="mt-6 md:mt-10 inline-block text-xl md:text-3xl font-semibold underline decoration-2 underline-offset-8 decoration-background/40 group-hover:decoration-background transition-colors">
          Escolher meu horário
        </span>
      </span>
    </Link>
  );
}
