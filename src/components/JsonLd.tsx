/** Dados estruturados (schema.org) lidos por buscadores e assistentes de IA. */
export function JsonLd({ graph }: { graph: object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // Nomes vêm do painel: escapar "<" impede fechar a tag por dentro.
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": graph,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
