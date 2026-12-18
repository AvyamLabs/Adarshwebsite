import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { GalleryGrid } from "@/components/sections/gallery-grid";
import { AsyncPageBoundary } from "@/components/layout/async-page-boundary";
import { PageBanner } from "@/components/layout/page-banner";
import { SectionHeading } from "@/components/sections/section-heading";
import { activities } from "@/data/activities";
import { getGalleryImages } from "@/lib/data/live";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("galleryPage.metadata");
  return {
    title: t("title"),
    description: t("description"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
      images: activities[0] ? [{ url: activities[0].cover_url }] : undefined,
    },
  };
}

const imageAltKeys = {
  "activity-01": "photos.annualDay",
  "activity-02": "photos.athletics",
  "activity-03": "photos.innovation",
  "activity-04": "photos.navratri",
  "activity-05": "photos.greenDay",
  "activity-06": "photos.independenceDay",
} as const;

export default function GalleryPage() {
  return (
    <AsyncPageBoundary>
      <GalleryPageContent />
    </AsyncPageBoundary>
  );
}

async function GalleryPageContent() {
  const [t, galleryResult] = await Promise.all([
    getTranslations("galleryPage"),
    getGalleryImages(),
  ]);
  const images =
    galleryResult.source === "supabase"
      ? galleryResult.data
      : activities.map((activity) => ({
          src: activity.cover_url,
          alt: t(imageAltKeys[activity.id as keyof typeof imageAltKeys]),
        }));

  return (
    <>
      <PageBanner
        title={t("bannerTitle")}
        backgroundImage={images[0]?.src}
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
          <div className="mt-10">
            <GalleryGrid images={images} />
          </div>
        </section>
      </main>
    </>
  );
}
