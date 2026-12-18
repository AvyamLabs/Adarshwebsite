import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageBanner } from "@/components/layout/page-banner";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("privacy.metadata");
  return {
    title: t("title"),
    description: t("description"),
    robots: { index: true, follow: true },
  };
}

export default async function PrivacyPage() {
  const t = await getTranslations("privacy");

  return (
    <>
      <PageBanner
        title={t("bannerTitle")}
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.current") },
        ]}
        size="default"
      />
      <main className="section-shell section-padding">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-fluid-2xl font-bold tracking-tight text-primary">
            {t("intro.title")}
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">{t("intro.text")}</p>
          <div className="mt-10 space-y-8">
            {(["contact", "essential", "tracking"] as const).map((section) => (
              <section key={section}>
                <h3 className="text-xl font-bold text-foreground">
                  {t(`sections.${section}Title`)}
                </h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  {t(`sections.${section}Text`)}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
