import { serviceLabel } from "@/lib/booking/services";
import { getCatalog } from "@/lib/catalog";
import { getFaqs } from "@/lib/seo";
import { hoursText, siteConfig } from "@/lib/site";
import { formatBRL, formatDuration } from "@/lib/utils";

/**
 * /llms.txt: resumo da barbearia em texto simples para assistentes de IA.
 * Preços e equipe vêm do painel, então nunca ficam desatualizados aqui.
 */
export async function GET() {
  const { services, barbers } = await getCatalog();
  const u = (path: string) => new URL(path, siteConfig.url).toString();

  const body = `# ${siteConfig.businessName}

> ${siteConfig.description}

## Endereço e contato
- Endereço: ${siteConfig.address.street}, ${siteConfig.address.city}, ${siteConfig.address.state}, CEP ${siteConfig.address.zip}, Brasil
- Mapa: ${siteConfig.address.mapsPlace}
- WhatsApp e telefone: ${siteConfig.phoneDisplay} (${siteConfig.phone})
- Instagram: ${siteConfig.social.instagram}

## Horário de funcionamento
${siteConfig.hours.map((h) => `- ${h.label}: ${h.value}`).join("\n")}

## Serviços e preços
${services
  .map((s) => {
    const { name, note } = serviceLabel(s.name);
    return `- ${name}: ${formatBRL(s.price_cents)}, ${formatDuration(s.duration_minutes)}${note ? ` (${note})` : ""}`;
  })
  .join("\n")}

## Barbeiros
${barbers.map((b) => `- ${b.name}`).join("\n")}

## Perguntas frequentes
${getFaqs(services)
  .filter((f) => f.a !== hoursText)
  .map((f) => `### ${f.q}\n${f.a}`)
  .join("\n\n")}

## Páginas
- [Agendar horário](${u("/agendar")}): horários livres de cada barbeiro, sem precisar de conta
- [Serviços e preços](${u("/servicos")}): tabela completa
- [Equipe](${u("/equipe")}): barbeiros e próximos horários livres
- [Contato](${u("/contato")}): endereço, mapa, WhatsApp e dúvidas
`;

  return new Response(body.replace(/\u00a0/g, " "), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
