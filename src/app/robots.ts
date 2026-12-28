import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

/**
 * Aberto para todos os buscadores e assistentes de IA (Google, Bing, GPTBot,
 * ClaudeBot, PerplexityBot...). Um bloco por robô não acrescentaria nada: quem
 * tem bloco próprio passa a ignorar as regras gerais.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/auth/"] },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
