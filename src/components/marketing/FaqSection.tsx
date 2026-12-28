import type { Faq } from "@/lib/seo";

/** Perguntas frequentes, com as respostas sempre abertas. */
export function FaqSection({ faqs }: { faqs: Faq[] }) {
  return (
    <section
      id="duvidas"
      aria-labelledby="faq-heading"
      className="border-t border-border py-14 md:py-24"
    >
      <div className="container-x grid lg:grid-cols-12 gap-x-16 gap-y-6">
        <h2
          id="faq-heading"
          className="lg:col-span-4 text-4xl md:text-6xl font-bold leading-[0.95] tracking-[-0.02em]"
        >
          Antes de vir
        </h2>
        <dl className="lg:col-span-8 divide-y divide-border">
          {faqs.map((f) => (
            <div key={f.q} className="py-5 first:lg:pt-1 last:pb-0">
              <dt className="text-lg md:text-xl font-semibold">{f.q}</dt>
              <dd className="mt-1.5 max-w-[62ch] text-foreground/80 leading-relaxed text-pretty">
                {f.a}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
