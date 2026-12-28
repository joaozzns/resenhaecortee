import type { Metadata } from "next";
import type { Barber, Service } from "@/lib/booking/types";
import { findCut, serviceLabel, totals } from "@/lib/booking/services";
import { formatBRL, formatDuration } from "@/lib/utils";
import { galleryImages, hoursText, siteConfig } from "@/lib/site";

const abs = (path: string) => new URL(path, siteConfig.url).toString();
export const BUSINESS_ID = abs("/#barbearia");

/**
 * Metadados de uma página pública: título, descrição, endereço canônico e
 * prévia de compartilhamento. O Next troca o openGraph inteiro do layout pelo
 * da página, por isso ele é montado completo aqui.
 */
export function pageMeta({
  title,
  description,
  path,
  absolute = false,
}: {
  title: string;
  description: string;
  path: string;
  /** Usa o título como está, sem o sufixo com o nome da barbearia. */
  absolute?: boolean;
}): Metadata {
  const full = absolute ? title : `${title} | ${siteConfig.name}`;
  const images = [
    { url: "/og.jpg", width: 1200, height: 630, alt: siteConfig.businessName },
  ];
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: siteConfig.name,
      url: path,
      title: full,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** Ficha da barbearia. "HairSalon" é o tipo do schema.org para barbearias. */
export function businessLd(services: Service[], barbers: Barber[]) {
  const prices = services.map((s) => s.price_cents);
  return {
    "@type": "HairSalon",
    "@id": BUSINESS_ID,
    name: siteConfig.businessName,
    alternateName: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    telephone: siteConfig.phone,
    logo: abs("/logo.png"),
    image: [abs("/og.jpg"), ...galleryImages.map((g) => abs(g.src))],
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.city,
      addressRegion: siteConfig.address.state,
      postalCode: siteConfig.address.zip,
      addressCountry: "BR",
    },
    geo: { "@type": "GeoCoordinates", ...siteConfig.address.geo },
    hasMap: siteConfig.address.mapsPlace,
    areaServed: { "@type": "City", name: "Itabira, Minas Gerais" },
    openingHoursSpecification: siteConfig.hours.flatMap((h) =>
      "opens" in h
        ? [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: h.days.map((d) => DAYS[d]),
              opens: h.opens,
              closes: h.closes,
            },
          ]
        : []
    ),
    sameAs: [
      siteConfig.social.instagram,
      siteConfig.social.facebook,
      siteConfig.address.mapsPlace,
    ],
    currenciesAccepted: "BRL",
    ...(prices.length > 0 && {
      priceRange: `${formatBRL(Math.min(...prices))} a ${formatBRL(Math.max(...prices))}`,
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Tabela de preços",
        itemListElement: services.map((s) => {
          const { name, note } = serviceLabel(s.name);
          return {
            "@type": "Offer",
            price: (s.price_cents / 100).toFixed(2),
            priceCurrency: "BRL",
            url: abs("/servicos"),
            itemOffered: {
              "@type": "Service",
              name,
              description: [formatDuration(s.duration_minutes), note]
                .filter(Boolean)
                .join(", "),
              provider: { "@id": BUSINESS_ID },
            },
          };
        }),
      },
    }),
    employee: barbers.map((b) => ({
      "@type": "Person",
      name: b.name,
      jobTitle: "Barbeiro",
      worksFor: { "@id": BUSINESS_ID },
    })),
    potentialAction: {
      "@type": "ReserveAction",
      name: "Agendar horário",
      target: {
        "@type": "EntryPoint",
        urlTemplate: abs("/agendar"),
        inLanguage: "pt-BR",
      },
    },
  };
}

export const websiteLd = {
  "@type": "WebSite",
  "@id": abs("/#site"),
  url: siteConfig.url,
  name: siteConfig.name,
  alternateName: siteConfig.businessName,
  inLanguage: "pt-BR",
  publisher: { "@id": BUSINESS_ID },
};

export const breadcrumbLd = (name: string, path: string) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Início", item: siteConfig.url },
    { "@type": "ListItem", position: 2, name, item: abs(path) },
  ],
});

export type Faq = { q: string; a: string };

/**
 * Perguntas frequentes. Só entra o que o sistema garante: preço e duração vêm
 * do painel, horário e endereço de lib/site.ts.
 */
export function getFaqs(services: Service[]): Faq[] {
  const cut = findCut(services);
  const beard = services.find((s) => /^barba$/i.test(s.name.trim()));
  const separate = services.filter((s) => serviceLabel(s.name).note);
  const list: Faq[] = [];

  if (cut) {
    const combo = beard && totals([cut, beard]);
    list.push({
      q: "Quanto custa o corte?",
      a:
        `O corte custa ${formatBRL(cut.price_cents)} e leva ${formatDuration(cut.duration_minutes)}.` +
        (beard && combo
          ? ` A barba custa ${formatBRL(beard.price_cents)}, e corte com barba sai por ${formatBRL(combo.cents)}, em ${formatDuration(combo.minutes)}.`
          : ""),
    });
  }
  list.push(
    {
      q: "Como marcar um horário?",
      a: `Pelo site: escolha o serviço, o barbeiro e um dos horários livres. Não precisa criar conta. Se preferir, chame no WhatsApp ${siteConfig.phoneDisplay}.`,
    },
    {
      q: "Onde fica a barbearia?",
      a: `Na ${siteConfig.address.street}, em ${siteConfig.address.city}, Minas Gerais. CEP ${siteConfig.address.zip}.`,
    },
    { q: "Qual é o horário de funcionamento?", a: hoursText },
    {
      q: "Dá para cancelar ou trocar o horário?",
      a: "Sim. Quem agendou com conta cancela ou troca em Minha conta. Quem agendou sem conta cancela pelo link que aparece na confirmação.",
    },
    {
      q: "Como é o pagamento?",
      a: "Você paga na barbearia, no dia do atendimento. Pelo site, só reserva o horário.",
    }
  );
  if (cut && separate.length > 0) {
    const names = separate.map((s) => serviceLabel(s.name).name);
    list.push({
      q: `${new Intl.ListFormat("pt-BR").format(names)} já incluem o corte?`,
      a:
        "Não, o corte é somado à parte. " +
        separate
          .map(
            (s) =>
              `${serviceLabel(s.name).name} com corte sai por ${formatBRL(s.price_cents + cut.price_cents)}`
          )
          .join("; ") +
        ".",
    });
  }
  return list;
}

export const faqLd = (faqs: Faq[]) => ({
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});
