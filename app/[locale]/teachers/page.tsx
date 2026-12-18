import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AsyncPageBoundary } from "@/components/layout/async-page-boundary";
import { PageBanner } from "@/components/layout/page-banner";
import { SectionHeading } from "@/components/sections/section-heading";
import { TeachersDirectory } from "@/components/sections/teachers-directory";
import { getPeople } from "@/lib/data/live";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("teachers.metadata");
  return {
    title: t("title"),
    description: t("description"),
    openGraph: { title: t("title"), description: t("description"), type: "website" },
  };
}

export default function TeachersPage() {
  return (
    <AsyncPageBoundary>
      <TeachersPageContent />
    </AsyncPageBoundary>
  );
}

async function TeachersPageContent() {
  const [t, peopleResult] = await Promise.all([getTranslations("teachers"), getPeople()]);
  const people = peopleResult.data;
  const teamBannerImage = people.find(
    (person) => person.category === "higher_secondary",
  )?.photo_url;
  const staff = people
    .filter((person) => person.is_active)
    .sort((left, right) => left.display_order - right.display_order);

  return (
    <>
      <PageBanner
        title={t("bannerTitle")}
        backgroundImage={teamBannerImage}
        size="large"
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.current") },
        ]}
      />
      <main>
        <section className="section-shell section-padding">
          <SectionHeading
            title={t("directory.title")}
            subtitle={t("directory.subtitle")}
            align="left"
            titleSize="large"
            fullWidth
          />
          <TeachersDirectory people={staff} />
        </section>
      </main>
    </>
  );
}
