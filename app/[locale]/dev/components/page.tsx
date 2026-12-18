/** Usage: Visit /dev/components to preview the reusable school website components. */

"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Eye, Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { FadeUp } from "@/components/animations/fade-up";
import { Stagger } from "@/components/animations/stagger";
import { SlideIn } from "@/components/animations/slide-in";
import { CountUp } from "@/components/animations/count-up";
import { ParallaxImage } from "@/components/animations/parallax-image";
import { DrawLine } from "@/components/animations/draw-line";
import { PageTransition } from "@/components/animations/page-transition";
import { activities } from "@/data/activities";
import { classTree } from "@/data/classes";
import { notices } from "@/data/notices";
import { people } from "@/data/people";
import { posts } from "@/data/posts";
import { testimonials } from "@/data/testimonials";
import { ActivityCard } from "@/components/cards/activity-card";
import { BlogCard } from "@/components/cards/blog-card";
import { ClassCard } from "@/components/cards/class-card";
import { EventCard } from "@/components/cards/event-card";
import { InfoCard } from "@/components/cards/info-card";
import { PersonCard } from "@/components/cards/person-card";
import { PageBanner } from "@/components/layout/page-banner";
import { PhotoTextRow } from "@/components/sections/photo-text-row";
import { SectionHeading } from "@/components/sections/section-heading";
import { StatCounter } from "@/components/sections/stat-counter";
import { TestimonialSlider } from "@/components/sections/testimonial-slider";
import { Timeline } from "@/components/sections/timeline";
import { VideoPlayer } from "@/components/sections/video-player";
import { NoticeTicker } from "@/components/sections/notice-ticker";
import { GalleryGrid } from "@/components/sections/gallery-grid";
import { CategoryChips } from "@/components/ui/category-chips";
import { SearchInput } from "@/components/ui/search-input";
import { Tag } from "@/components/ui/tag";
import { Button } from "@/components/ui/button";
import { addStaffMetrics } from "@/lib/staff";
import type { Person } from "@/types";

export default function ComponentsShowcasePage() {
  const t = useTranslations("componentDemo");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [transitionIndex, setTransitionIndex] = useState(0);
  const [previewPeople, setPreviewPeople] = useState<Person[]>([]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const now = new Date();
      setPreviewPeople(people.map((person) => addStaffMetrics(person, 150, now)));
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const categories = ["all", "research", "programs", "events", "innovation"].map((id) => ({
    id,
    label: t(`categories.${id}`),
  }));
  const filteredPosts = useMemo(
    () =>
      posts.filter((post) => {
        const matchesCategory = category === "all" || post.category.toLowerCase() === category;
        const searchText = `${post.title} ${post.excerpt} ${post.category}`.toLowerCase();
        return matchesCategory && searchText.includes(query.toLowerCase());
      }),
    [category, query],
  );
  const timelineItems = ["item1", "item2", "item3"].map((item) => ({
    id: item,
    date: t(`timeline.${item}.date`),
    title: t(`timeline.${item}.title`),
    description: t(`timeline.${item}.description`),
  }));
  const galleryImages = activities.map((activity) => ({
    src: activity.cover_url,
    alt: activity.title,
  }));
  const featuredActivity = activities[0];
  const featuredEvent = activities[1];
  const featuredPerson = previewPeople[0];
  const featuredTeacher = previewPeople[1];
  const featuredClass = classTree[0];

  if (!featuredActivity || !featuredEvent || !featuredClass) {
    return null;
  }

  return (
    <>
      <PageBanner
        title={t("title")}
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.current") },
        ]}
      />
      <p className="section-shell pt-8 text-muted-foreground">{t("description")}</p>
      <main className="flex-1">
        <div className="bg-primary">
          <NoticeTicker notices={notices} />
        </div>

        <section className="section-shell section-padding">
          <SectionHeading title={t("animations.title")} subtitle={t("animations.description")} />
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <FadeUp>
              <div className="h-full rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-soft-sm">
                <p className="text-sm font-bold text-secondary">{t("animations.fadeUp")}</p>
              </div>
            </FadeUp>
            <SlideIn from="left">
              <div className="h-full rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-soft-sm">
                <p className="text-sm font-bold text-secondary">{t("animations.slideIn")}</p>
              </div>
            </SlideIn>
          </div>
          <Stagger className="mt-5 grid gap-4 sm:grid-cols-3">
            {["first", "second", "third"].map((item) => (
              <div
                key={item}
                className="rounded-[var(--radius-card)] border border-border bg-card p-5 text-center font-semibold shadow-soft-sm"
              >
                {t(`animations.staggerItems.${item}`)}
              </div>
            ))}
          </Stagger>
          <div className="mt-8 grid items-center gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[var(--radius-card)] border border-border bg-card p-5 text-center shadow-soft-sm">
              <p className="text-sm font-semibold text-muted-foreground">
                {t("animations.countUp")}
              </p>
              <p className="mt-2 text-3xl font-bold text-primary">
                <CountUp value={1280} suffix="+" />
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-muted-foreground">
                {t("animations.parallax")}
              </p>
              <ParallaxImage
                src={featuredActivity.cover_url}
                alt={featuredActivity.title}
                className="aspect-video rounded-[var(--radius-card)]"
              />
            </div>
            <div className="relative flex h-48 items-center">
              <DrawLine className="absolute inset-0 h-full w-full text-accent" />
              <p className="relative z-10 rounded bg-background px-2 text-sm text-muted-foreground">
                {t("animations.drawLine")}
              </p>
            </div>
            <div className="space-y-3">
              <PageTransition transitionKey={transitionIndex}>
                <div className="rounded-[var(--radius-card)] border border-border bg-card p-5 text-center font-semibold text-primary shadow-soft-sm">
                  {t("animations.transitionSample")} {transitionIndex}
                </div>
              </PageTransition>
              <p className="text-sm text-muted-foreground">{t("animations.pageTransition")}</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => setTransitionIndex((index) => index + 1)}
              >
                {t("animations.replay")}
              </Button>
            </div>
          </div>
        </section>

        <section className="section-shell section-padding">
          <SectionHeading
            eyebrow={t("sectionHeading.eyebrow")}
            title={t("sectionHeading.title")}
            subtitle={t("sectionHeading.subtitle")}
          />
          <div className="mt-10">
            <Tag variant="gold">{t("tag")}</Tag>
          </div>
          <Stagger className="mt-12 grid gap-5 md:grid-cols-3">
            <InfoCard
              icon={<BookOpen aria-hidden="true" />}
              title={t("infoCards.mottoTitle")}
              text={t("infoCards.mottoText")}
            />
            <InfoCard
              icon={<Eye aria-hidden="true" />}
              title={t("infoCards.visionTitle")}
              text={t("infoCards.visionText")}
            />
            <InfoCard
              icon={<Heart aria-hidden="true" />}
              title={t("infoCards.missionTitle")}
              text={t("infoCards.missionText")}
            />
          </Stagger>
        </section>

        <section className="bg-muted/50">
          <div className="section-shell section-padding">
            <SectionHeading title={t("sections.statistics")} />
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <StatCounter value={1280} suffix="+" label={t("stats.students")} />
              <StatCounter value={people.length} label={t("stats.educators")} />
              <StatCounter value={28} suffix="+" label={t("stats.years")} />
            </div>
          </div>
        </section>

        <section className="section-shell section-padding">
          <SectionHeading title={t("sections.people")} />
          <Stagger className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredPerson && <PersonCard person={featuredPerson} variant="spotlight" />}
            {featuredTeacher && <PersonCard person={featuredTeacher} variant="grid" />}
            {featuredTeacher && (
              <PersonCard person={previewPeople[8] ?? featuredTeacher} variant="compact" />
            )}
          </Stagger>
        </section>

        <section className="bg-muted/50">
          <div className="section-shell section-padding">
            <SectionHeading title={t("sections.classes")} />
            <Stagger className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {classTree.map((classNode) => (
                <ClassCard key={classNode.id} classNode={classNode} />
              ))}
            </Stagger>
          </div>
        </section>

        <section className="section-shell section-padding">
          <SectionHeading title={t("sections.activities")} />
          <Stagger className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {activities.slice(0, 3).map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </Stagger>
        </section>

        <section className="bg-muted/50">
          <div className="section-shell section-padding">
            <SectionHeading title={t("sections.events")} />
            <div className="mt-8 max-w-3xl">
              <EventCard event={featuredEvent} />
            </div>
          </div>
        </section>

        <section className="section-shell section-padding">
          <SectionHeading title={t("sections.stories")} />
          <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CategoryChips
              categories={categories}
              value={category}
              onChange={setCategory}
              ariaLabel={t("categories.all")}
            />
            <SearchInput
              value={query}
              onChange={setQuery}
              label={t("search.label")}
              placeholder={t("search.placeholder")}
            />
          </div>
          <Stagger className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.length > 0 ? (
              filteredPosts.map((post) => <BlogCard key={post.id} post={post} />)
            ) : (
              <p className="text-muted-foreground">{t("search.noResults")}</p>
            )}
          </Stagger>
        </section>

        <section className="bg-muted/50">
          <div className="section-shell section-padding">
            <SectionHeading title={t("sections.timeline")} />
            <div className="mx-auto mt-8 max-w-3xl">
              <Timeline items={timelineItems} />
            </div>
          </div>
        </section>

        <section className="section-shell section-padding">
          <PhotoTextRow
            image={{ src: featuredActivity.cover_url, alt: t("photoText.imageAlt") }}
            title={t("photoText.title")}
            text={t("photoText.text")}
            circular
          />
        </section>

        <section className="bg-muted/50">
          <div className="section-shell section-padding">
            <SectionHeading title={t("sections.video")} />
            <div className="mx-auto mt-8 max-w-4xl">
              <VideoPlayer src={t("video.src")} poster={featuredActivity.cover_url} />
            </div>
          </div>
        </section>

        <section className="section-shell section-padding">
          <SectionHeading title={t("sections.stories")} />
          <div className="mt-8">
            <TestimonialSlider testimonials={testimonials} />
          </div>
        </section>

        <section className="bg-muted/50">
          <div className="section-shell section-padding">
            <SectionHeading title={t("sections.gallery")} />
            <div className="mt-8">
              <GalleryGrid images={galleryImages} />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
