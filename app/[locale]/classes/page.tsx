import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageBanner } from "@/components/layout/page-banner";
import { AsyncPageBoundary } from "@/components/layout/async-page-boundary";
import { SectionHeading } from "@/components/sections/section-heading";
import { ClassesExplorer } from "@/components/sections/classes-explorer";
import { aboutPageData } from "@/data/about";
import { getClassTree, getPeople } from "@/lib/data/live";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("classesPage.metadata");
  return {
    title: t("title"),
    description: t("description"),
    openGraph: { title: t("title"), description: t("description"), type: "website" },
  };
}

export default function ClassesPage() {
  return (
    <AsyncPageBoundary>
      <ClassesPageContent />
    </AsyncPageBoundary>
  );
}

async function ClassesPageContent() {
  const [t, peopleResult, classTreeResult] = await Promise.all([
    getTranslations("classesPage"),
    getPeople(),
    getClassTree(),
  ]);
  const people = peopleResult.data;
  const classTree = classTreeResult.data;
  const activeTeachers = people
    .filter((person) => person.is_active)
    .sort((left, right) => left.display_order - right.display_order);

  return (
    <>
      <PageBanner
        title={t("bannerTitle")}
        backgroundImage={aboutPageData.schoolImage}
        size="large"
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
          <ClassesExplorer people={activeTeachers} classTree={classTree} />
        </section>
      </main>
    </>
  );
}
