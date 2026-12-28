import type { MetadataRoute } from "next";
import { galleryImages, siteConfig } from "@/lib/site";

// Data da última mudança de conteúdo. Atualize ao mexer nos textos: uma data
// que muda sozinha a cada visita faz o buscador deixar de confiar nela.
const UPDATED = "2026-12-27";

/** Só páginas públicas. Login e cadastro ficam fora: são noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  const abs = (path: string) => new URL(path, siteConfig.url).toString();
  return [
    { url: abs("/"), images: galleryImages.map((g) => abs(g.src)) },
    { url: abs("/servicos") },
    { url: abs("/agendar") },
    { url: abs("/equipe") },
    { url: abs("/contato") },
    { url: abs("/termos") },
    { url: abs("/privacidade") },
  ].map((r) => ({ ...r, lastModified: UPDATED }));
}
