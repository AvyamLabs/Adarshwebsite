import { Camera, CirclePlay, Mail, MapPin, Phone, UsersRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/data/site";
import { CopyrightYear } from "@/components/layout/copyright-year";

const socialIcons = {
  facebook: UsersRound,
  instagram: Camera,
  youtube: CirclePlay,
} as const;

type FooterProps = {
  contact?: {
    address: string;
    phone: string;
    email: string;
    boardAffiliationNumber: string;
  };
  socials?: ReadonlyArray<{ key: keyof typeof socialIcons; href: string }>;
};

export function Footer({
  contact = {
    address: siteConfig.contact.address,
    phone: siteConfig.contact.phone,
    email: siteConfig.contact.email,
    boardAffiliationNumber: siteConfig.contact.boardAffiliationNumber,
  },
  socials = siteConfig.socials,
}: FooterProps) {
  const t = useTranslations("layout");

  return (
    <footer className="border-t border-border bg-card">
      <div className="section-shell grid gap-10 py-12 md:grid-cols-2 md:py-16 lg:grid-cols-[1.4fr_0.8fr_1fr]">
        <div>
          <Link
            href="/"
            aria-label={siteConfig.name}
            className="inline-flex min-h-11 items-center gap-3 rounded-xl text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-accent font-bold text-primary">
              {siteConfig.initials}
            </span>
            <span className="text-lg font-bold">{siteConfig.name}</span>
          </Link>
          <p className="mt-4 max-w-sm leading-relaxed text-muted-foreground">{t("footer.about")}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {socials.map(({ key, href }) => {
              const Icon = socialIcons[key];
              const label = t(`socials.${key}`);

              return href ? (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border text-primary transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Icon aria-hidden="true" className="size-5" />
                </a>
              ) : (
                <span
                  key={key}
                  aria-label={label}
                  title={label}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-border text-muted-foreground"
                >
                  <Icon aria-hidden="true" className="size-5" />
                </span>
              );
            })}
          </div>
        </div>

        <div>
          <h2 className="text-base font-bold text-foreground">{t("footer.quickLinks")}</h2>
          <nav aria-label={t("footer.quickLinks")} className="mt-4 flex flex-col items-start gap-1">
            {siteConfig.navigation.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {t(`navigation.${item.key}`)}
              </Link>
            ))}
          </nav>
        </div>

        <div>
          <h2 className="text-base font-bold text-foreground">{t("footer.contact")}</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-3">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-secondary" />
              <span>{contact.address || t("footer.addressPending")}</span>
            </li>
            <li className="flex items-start gap-3">
              <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-secondary" />
              {contact.phone ? (
                <a
                  href={`tel:${contact.phone}`}
                  className="rounded-sm hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {contact.phone}
                </a>
              ) : (
                <span>{t("footer.phonePending")}</span>
              )}
            </li>
            <li className="flex items-start gap-3">
              <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-secondary" />
              {contact.email ? (
                <a
                  href={`mailto:${contact.email}`}
                  className="break-all hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {contact.email}
                </a>
              ) : (
                <span>{t("footer.emailPending")}</span>
              )}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="section-shell flex flex-col gap-2 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <CopyrightYear />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href="/privacy"
              className="min-h-11 inline-flex items-center hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t("footer.privacy")}
            </Link>
            <p>
              {t("footer.affiliation")}:{" "}
              {contact.boardAffiliationNumber || t("footer.affiliationPending")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
