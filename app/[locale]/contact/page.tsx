import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/sections/contact-form";
import { MapEmbed } from "@/components/sections/map-embed";
import { AsyncPageBoundary } from "@/components/layout/async-page-boundary";
import { PageBanner } from "@/components/layout/page-banner";
import { SectionHeading } from "@/components/sections/section-heading";
import { siteConfig } from "@/data/site";
import { getContactSetting, getSiteSettings } from "@/lib/data/live";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contactPage.metadata");
  return {
    title: t("title"),
    description: t("description"),
    openGraph: { title: t("title"), description: t("description"), type: "website" },
  };
}

export default function ContactPage() {
  return (
    <AsyncPageBoundary>
      <ContactPageContent />
    </AsyncPageBoundary>
  );
}

async function ContactPageContent() {
  const [t, settingsResult] = await Promise.all([
    getTranslations("contactPage"),
    getSiteSettings(),
  ]);
  const settings = settingsResult.data;
  const contactAddress = getContactSetting(settings, "address") || siteConfig.contact.address;
  const contactPhone = getContactSetting(settings, "phone") || siteConfig.contact.phone;
  const contactEmail = getContactSetting(settings, "email") || siteConfig.contact.email;
  const officeHours = getContactSetting(settings, "office_hours");
  const address = contactAddress || t("details.addressPending");
  const phone = contactPhone || t("details.phonePending");
  const email = contactEmail || t("details.emailPending");
  const mapSrc =
    getContactSetting(settings, "map_url") ||
    (contactAddress
      ? `https://www.google.com/maps?q=${encodeURIComponent(contactAddress)}&output=embed`
      : undefined);

  const faqs = [
    { id: "admissions", question: t("faq.admissionsQuestion"), answer: t("faq.admissionsAnswer") },
    { id: "office", question: t("faq.officeQuestion"), answer: t("faq.officeAnswer") },
    { id: "visit", question: t("faq.visitQuestion"), answer: t("faq.visitAnswer") },
  ];

  return (
    <>
      <PageBanner
        title={t("bannerTitle")}
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.current") },
        ]}
      />
      <main>
        <section className="section-shell section-padding">
          <SectionHeading
            title={t("intro.title")}
            subtitle={t("intro.subtitle")}
            align="left"
            titleSize="large"
            fullWidth
          />

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
            <ContactForm />

            <div className="space-y-5">
              <section className="rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-soft-sm">
                <h2 className="text-xl font-bold text-primary">{t("details.title")}</h2>
                <dl className="mt-5 space-y-5">
                  <div className="flex gap-3">
                    <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-secondary" />
                    <div>
                      <dt className="font-semibold text-foreground">{t("details.address")}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {address}
                      </dd>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Phone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-secondary" />
                    <div>
                      <dt className="font-semibold text-foreground">{t("details.phone")}</dt>
                      <dd className="mt-1 text-sm text-muted-foreground">
                        {contactPhone ? (
                          <a href={`tel:${contactPhone}`} className="hover:text-secondary">
                            {phone}
                          </a>
                        ) : (
                          phone
                        )}
                      </dd>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Mail aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-secondary" />
                    <div>
                      <dt className="font-semibold text-foreground">{t("details.email")}</dt>
                      <dd className="mt-1 text-sm text-muted-foreground">
                        {contactEmail ? (
                          <a
                            href={`mailto:${contactEmail}`}
                            className="break-all hover:text-secondary"
                          >
                            {email}
                          </a>
                        ) : (
                          email
                        )}
                      </dd>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Clock3 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-secondary" />
                    <div>
                      <dt className="font-semibold text-foreground">{t("details.officeHours")}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {officeHours || t("details.officeHoursPending")}
                      </dd>
                    </div>
                  </div>
                </dl>
              </section>
              <MapEmbed
                src={mapSrc}
                title={t("map.title")}
                unavailableMessage={t("map.unavailable")}
              />
            </div>
          </div>
        </section>

        <section className="bg-muted/60">
          <div className="section-shell section-padding">
            <SectionHeading title={t("faq.title")} subtitle={t("faq.subtitle")} />
            <div className="mx-auto mt-10 max-w-3xl divide-y divide-border rounded-[var(--radius-card)] border border-border bg-card px-5 shadow-soft-sm sm:px-7">
              {faqs.map((faq) => (
                <details key={faq.id} className="group py-5">
                  <summary className="cursor-pointer list-none pr-6 font-semibold text-foreground marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span
                      aria-hidden="true"
                      className="float-right text-secondary transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
