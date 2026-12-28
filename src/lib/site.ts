export const siteConfig = {
  name: "Resenha e Corte",
  // Nome completo, igual ao da ficha no Google Maps
  businessName: "Barbearia Resenha e Corte",
  shortName: "Resenha",
  tagline: "O corte que define seu estilo.",
  // A mesma frase, nas quebras de linha do topo da home
  taglineLines: ["O corte", "que define", "seu estilo."],
  description:
    "Barbearia em Itabira, Minas Gerais: corte, barba, sobrancelha, luzes, nevou e colorido, com horário marcado pelo site.",
  city: "Itabira",
  state: "MG",
  address: {
    street: "Rua João Rodrigues Bragança, 33",
    city: "Itabira",
    state: "MG",
    // CEP da rua nos Correios
    zip: "35900-029",
    geo: { latitude: -19.6254282, longitude: -43.229589 },
    // Ficha da barbearia no Google Maps
    mapsPlace: "https://www.google.com/maps?cid=8365343642808692266",
    full: "Rua João Rodrigues Bragança, 33, Itabira, MG",
    mapsEmbed:
      "https://www.google.com/maps?q=Rua+Jo%C3%A3o+Rodrigues+Bragan%C3%A7a+33+Itabira+MG&output=embed",
    mapsLink: "https://www.google.com/maps/search/?api=1&query=Rua+Jo%C3%A3o+Rodrigues+Bragan%C3%A7a+33+Itabira+MG",
  },
  phone: "+5531987840324",
  phoneDisplay: "(31) 9 8784-0324",
  whatsapp: "5531987840324",
  whatsappMessage: "Olá! Vim pelo site, gostaria de agendar um horário.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  social: {
    instagram: "https://instagram.com/resenhaecorte_",
    facebook: "https://facebook.com/resenhaecorte",
  },
  // days: 0 = domingo ... 6 = sábado
  hours: [
    { label: "Segunda a sexta", value: "8h às 20h", opens: "08:00", closes: "20:00", days: [1, 2, 3, 4, 5] },
    { label: "Sábado", value: "7h às 16h", opens: "07:00", closes: "16:00", days: [6] },
    { label: "Domingo", value: "Fechado", days: [0] },
  ],
} as const;

// Os mesmos horários de `hours`, em frase. Mudou um, mude o outro.
export const hoursText =
  "Segunda a sexta, das 8h às 20h. Sábado, das 7h às 16h. Domingo, fechado.";

export const navLinks = [
  { label: "Início", href: "/" },
  { label: "Serviços", href: "/servicos" },
  { label: "Equipe", href: "/equipe" },
  { label: "Contato", href: "/contato" },
] as const;

export const whatsappHref = (message: string = siteConfig.whatsappMessage) =>
  `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(message)}`;

// Galeria: fotos reais. Para adicionar, solte o arquivo em public/gallery/ e
// inclua aqui. `services` são os nomes no catálogo que resultam nesse visual:
// o botão "Quero um assim" já leva para o agendamento com eles marcados.
export const galleryImages = [
  {
    src: "/gallery/corte3.png",
    title: "Nevou",
    detail: "Platinado curto com degradê",
    alt: "Cabelo platinado curto com degradê, visto de lado",
    services: ["Corte", "Nevou (Sem corte)"],
  },
  {
    src: "/gallery/corte1.png",
    title: "Degradê",
    detail: "Cacheado em cima, lateral sombreada",
    alt: "Cabelo cacheado volumoso em cima com degradê na lateral",
    services: ["Corte"],
  },
  {
    src: "/gallery/corte2.png",
    title: "Moicano",
    detail: "Contorno marcado na testa e na lateral",
    alt: "Cabelo crespo com degradê e contorno marcado na testa",
    services: ["Corte"],
  },
];
