import Image from "next/image";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { BookOpen, FlaskConical, Trophy } from "lucide-react";
import { InfoCard } from "@/components/cards/info-card";
import { AsyncPageBoundary } from "@/components/layout/async-page-boundary";
import { PageBanner } from "@/components/layout/page-banner";
import { PhotoTextRow } from "@/components/sections/photo-text-row";
import { SectionHeading } from "@/components/sections/section-heading";
import { TestimonialSlider } from "@/components/sections/testimonial-slider";
import { Timeline } from "@/components/sections/timeline";
import { VideoPlayer } from "@/components/sections/video-player";
import { Stagger } from "@/components/animations/stagger";
import { aboutPageData } from "@/data/about";
import {
  getAlumni,
  getPeople,
  getSiteSettings,
  getTestimonials,
  getTimelineItems,
} from "@/lib/data/live";

export async function generateMetadata(): Promise<Metadata> {
  const [t, settingsResult] = await Promise.all([
    getTranslations("about.metadata"),
    getSiteSettings(),
  ]);
  const bannerImage =
    settingsResult.data?.about_banner_image_url.trim() ||
    (settingsResult.source === "supabase" ? "/school-placeholder.svg" : aboutPageData.bannerImage);
  return {
    title: t("title"),
    description: t("description"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
      images: [{ url: bannerImage }],
    },
  };
}

const facilityIcons = {
  library: BookOpen,
  scienceLab: FlaskConical,
  sports: Trophy,
} as const;

export default function AboutPage() {
  return (
    <AsyncPageBoundary>
      <AboutPageContent />
    </AsyncPageBoundary>
  );
}

async function AboutPageContent() {
  const [t, tPerson, locale] = await Promise.all([
    getTranslations("about"),
    getTranslations("componentUI.person"),
    getLocale(),
  ]);
  const fallbackTimeline = aboutPageData.timeline.map((item) => ({
    id: item.id,
    date: item.id === "today" ? t("journey.todayDate") : item.date,
    title: t(`journey.${item.id}Title`),
    description: t(`journey.${item.id}Description`),
  }));
  const fallbackAlumni = aboutPageData.alumni.map((alumnus, index) => ({
    id: alumnus.id,
    name: alumnus.name,
    batch: Number(alumnus.batch),
    achievement: t(`alumni.${alumnus.achievementId}`),
    photo_url: alumnus.photo,
    display_order: index,
  }));
  const [peopleResult, testimonialsResult, alumniResult, settingsResult] = await Promise.all([
    getPeople(),
    getTestimonials(),
    getAlumni(fallbackAlumni),
    getSiteSettings(),
  ]);
  const people = peopleResult.data;
  const testimonials = testimonialsResult.data;
  const alumni = alumniResult.data;
  const settings = settingsResult.data;
  const imageFallback =
    settingsResult.source === "supabase" ? "/school-placeholder.svg" : undefined;
  const bannerImage =
    settings?.about_banner_image_url.trim() || imageFallback || aboutPageData.bannerImage;
  const trustImage = settings?.about_image_url.trim() || imageFallback || aboutPageData.schoolImage;
  const missionImage =
    settings?.mission_image_url.trim() || imageFallback || aboutPageData.missionImage;
  const visionImage =
    settings?.vision_image_url.trim() || imageFallback || aboutPageData.visionImage;
  const journeyPoster =
    settings?.journey_poster_url.trim() || imageFallback || aboutPageData.journeyPoster;
  const trustName = settings?.trust_name.trim() || t("intro.title");
  const trustQuote = settings?.trust_quote.trim() || t("intro.text");
  const principal = people.find((person) => person.category === "principal");

  const timelineItems =
    settings && !settings.is_demo
      ? getTimelineItems(settings, fallbackTimeline)
      : locale === "en"
        ? getTimelineItems(settings, fallbackTimeline)
        : fallbackTimeline;
  const visibleTestimonials = testimonials.filter((item) => item.is_visible).slice(0, 3);

  return (
    <>
      <PageBanner
        title={t("bannerTitle")}
        backgroundImage={bannerImage}
        size="large"
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.current") },
        ]}
      />
      <main>
        <section className="section-shell section-padding">
          <PhotoTextRow
            image={{ src: trustImage, alt: t("intro.imageAlt") }}
            title={trustName}
            text={`“${trustQuote}”`}
          />
        </section>

        <section className="section-shell section-padding pt-0">
          <div className="space-y-20 md:space-y-28">
            <PhotoTextRow
              image={{ src: missionImage, alt: t("mission.imageAlt") }}
              title={t("mission.title")}
              text={
                locale === "en" && settings?.mission.trim() ? settings.mission : t("mission.text")
              }
              circular
            />
            <PhotoTextRow
              image={{ src: visionImage, alt: t("vision.imageAlt") }}
              title={t("vision.title")}
              text={locale === "en" && settings?.vision.trim() ? settings.vision : t("vision.text")}
              reverse
              circular
            />
          </div>
        </section>

        <section className="bg-muted/60">
          <div className="section-shell section-padding">
            <SectionHeading title={t("journey.title")} subtitle={t("journey.subtitle")} />
            <div className="mx-auto mt-10 max-w-5xl">
              <VideoPlayer
                src={settings?.journey_video_url.trim() || aboutPageData.journeyVideo}
                poster={journeyPoster}
              />
            </div>
            <div className="mx-auto mt-14 max-w-3xl">
              <Timeline items={timelineItems} />
            </div>
          </div>
        </section>

        {principal && (
          <section className="section-shell section-padding">
            <SectionHeading eyebrow={t("principal.eyebrow")} title={t("principal.title")} />
            <article className="mx-auto mt-10 grid max-w-5xl overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-soft-md md:grid-cols-[0.8fr_1.2fr]">
              <div className="relative min-h-72 bg-muted md:min-h-full">
                <Image
                  src={principal.photo_url}
                  alt={t("principal.imageAlt", { name: principal.name })}
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="p-6 sm:p-9 lg:p-12">
                <span aria-hidden="true" className="text-6xl font-bold leading-none text-accent">
                  &ldquo;
                </span>
                <blockquote className="text-fluid-lg leading-relaxed text-card-foreground">
                  {t("principal.message")}
                </blockquote>
                <div className="mt-7 border-t border-border pt-5">
                  <p className="font-bold text-card-foreground">{principal.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {tPerson("categories.principal")}
                  </p>
                </div>
              </div>
            </article>
          </section>
        )}

        <section className="bg-muted/60">
          <div className="section-shell section-padding">
            <SectionHeading title={t("facilities.title")} subtitle={t("facilities.subtitle")} />
            <Stagger className="mt-10 grid gap-5 md:grid-cols-3">
              {aboutPageData.facilities.map((facility) => {
                const Icon = facilityIcons[facility.icon];
                return (
                  <InfoCard
                    key={facility.id}
                    icon={<Icon />}
                    title={t(`facilities.${facility.id}Title`)}
                    text={t(`facilities.${facility.id}Description`)}
                  />
                );
              })}
            </Stagger>
          </div>
        </section>

        <section className="section-shell section-padding">
          <SectionHeading title={t("alumni.title")} subtitle={t("alumni.subtitle")} />
          <Stagger className="mt-10 grid gap-5 md:grid-cols-3">
            {alumni.map((alumnus) => (
              <article
                key={alumnus.id}
                className="group overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-soft-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-soft-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  <Image
                    src={alumnus.photo_url}
                    alt={alumnus.name}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <p className="text-sm font-semibold text-secondary">
                    {alumnus.batch !== null && t("alumni.batchLabel", { year: alumnus.batch })}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-card-foreground">{alumnus.name}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">
                    {alumnus.achievement}
                  </p>
                </div>
              </article>
            ))}
          </Stagger>
        </section>

        <section className="bg-muted/60">
          <div className="section-shell section-padding">
            <SectionHeading title={t("testimonials.title")} subtitle={t("testimonials.subtitle")} />
            <div className="mt-10">
              <TestimonialSlider testimonials={visibleTestimonials} />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
