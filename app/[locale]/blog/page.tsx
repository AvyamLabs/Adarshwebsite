import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { BlogBrowser } from "@/components/sections/blog-browser";
import { AsyncPageBoundary } from "@/components/layout/async-page-boundary";
import { PageBanner } from "@/components/layout/page-banner";
import { SectionHeading } from "@/components/sections/section-heading";
import { getBlogData } from "@/lib/data/live";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("blogPage.metadata");
  return {
    title: t("title"),
    description: t("description"),
    openGraph: { title: t("title"), description: t("description"), type: "website" },
  };
}

export default function BlogPage() {
  return (
    <AsyncPageBoundary>
      <BlogPageContent />
    </AsyncPageBoundary>
  );
}

async function BlogPageContent() {
  const [t, locale, blogResult] = await Promise.all([
    getTranslations("blogPage"),
    getLocale(),
    getBlogData(),
  ]);
  const categoryLabels: Record<string, string> = {
    research: t("categories.research"),
    programs: t("categories.programs"),
    events: t("categories.events"),
    innovation: t("categories.innovation"),
  };
  const categories = blogResult.data.categories.map((category) => ({
    ...category,
    name: categoryLabels[category.slug] ?? category.name,
  }));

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

          <div className="mt-14">
            <BlogBrowser
              posts={blogResult.data.posts}
              categories={categories}
              locale={locale}
              labels={{
                all: t("categories.all"),
                featured: t("featured"),
                readMore: t("readMore"),
                categoryLabel: t("categories.label"),
                searchLabel: t("search.label"),
                searchPlaceholder: t("search.placeholder"),
                noResults: t("search.noResults"),
                noPosts: t("search.noPosts"),
                previous: t("pagination.previous"),
                next: t("pagination.next"),
                paginationLabel: t("pagination.label"),
                page: t("pagination.page", { current: "{current}", total: "{total}" }),
              }}
            />
          </div>
        </section>
      </main>
    </>
  );
}
