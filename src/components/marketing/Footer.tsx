import Image from "next/image";
import Link from "next/link";
import { siteConfig, navLinks, whatsappHref } from "@/lib/site";
import { InstagramIcon, FacebookIcon } from "./social-icons";

const link =
  "inline-block py-1 text-foreground/75 hover:text-accent transition-colors";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container-x py-14 md:py-20 grid grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-12">
        <div className="col-span-2 lg:col-span-5">
          <Link href="/" aria-label="Resenha e Corte, início">
            <Image
              src="/logo.png"
              alt="Barbearia Resenha e Corte"
              width={354}
              height={268}
              className="h-28 md:h-32 w-auto"
            />
          </Link>
        </div>

        <nav aria-label="Rodapé" className="col-span-2">
          <ul className="grid grid-cols-2 lg:grid-cols-1">
            {[
              ...navLinks,
              { label: "Agendar", href: "/agendar" },
              { label: "Minha conta", href: "/minha-conta" },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="col-span-2 lg:col-span-5">
          <li>
            <a
              href={siteConfig.address.mapsLink}
              target="_blank"
              rel="noreferrer noopener"
              className={link}
            >
              {siteConfig.address.full}
            </a>
          </li>
          <li>
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noreferrer noopener"
              className={link}
            >
              WhatsApp {siteConfig.phoneDisplay}
            </a>
          </li>
          <li>
            <a href={`mailto:${siteConfig.email}`} className={`${link} break-all`}>
              {siteConfig.email}
            </a>
          </li>
          <li className="mt-4 flex gap-2 -ml-3">
            <a
              href={siteConfig.social.instagram}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Instagram"
              className="grid place-items-center h-11 w-11 text-foreground/80 hover:text-accent transition-colors"
            >
              <InstagramIcon className="h-5 w-5" />
            </a>
            <a
              href={siteConfig.social.facebook}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Facebook"
              className="grid place-items-center h-11 w-11 text-foreground/80 hover:text-accent transition-colors"
            >
              <FacebookIcon className="h-5 w-5" />
            </a>
          </li>
        </ul>
      </div>

      <div className="container-x pb-28 lg:pb-8 text-sm text-muted flex flex-wrap gap-x-6 gap-y-2">
        <p>
          © {new Date().getFullYear()} {siteConfig.name}
        </p>
        <Link href="/termos" className="hover:text-accent">
          Termos de uso
        </Link>
        <Link href="/privacidade" className="hover:text-accent">
          Privacidade
        </Link>
      </div>
    </footer>
  );
}
