"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import useEmblaCarousel from "embla-carousel-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type FocusEvent, type KeyboardEvent } from "react";
import { useReducedMotionPreference } from "@/components/animations/use-reduced-motion";
import { SectionHeading } from "@/components/sections/section-heading";
import type { Person } from "@/types";

type TeacherSpotlightProps = {
  people: Person[];
};

export function TeacherSpotlight({ people }: TeacherSpotlightProps) {
  const t = useTranslations();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    loop: true,
    duration: 35,
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const reducedMotion = useReducedMotionPreference();
  const paused = hovered || focused || touching;

  useEffect(() => {
    if (!emblaApi) return;

    const root = emblaApi.rootNode();
    const slides = root.querySelectorAll<HTMLElement>("[data-spotlight-slide]");
    const observer = new IntersectionObserver(
      () => {
        const rootBounds = root.getBoundingClientRect();
        const center = rootBounds.left + rootBounds.width / 2;
        const visibleSlides = Array.from(slides).filter((slide) => {
          const bounds = slide.getBoundingClientRect();
          return bounds.right > rootBounds.left && bounds.left < rootBounds.right;
        });
        const centered = visibleSlides.reduce<HTMLElement | null>((nearest, slide) => {
          if (!nearest) return slide;
          const slideCenter = slide.getBoundingClientRect().left + slide.offsetWidth / 2;
          const nearestCenter = nearest.getBoundingClientRect().left + nearest.offsetWidth / 2;
          return Math.abs(slideCenter - center) < Math.abs(nearestCenter - center)
            ? slide
            : nearest;
        }, null);

        if (centered) setActiveIndex(Number(centered.dataset.index));
      },
      { root, threshold: [0.25, 0.5, 0.75] },
    );

    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || paused || reducedMotion || people.length < 2) return;

    let timer: number | undefined;
    const scheduleNext = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => emblaApi.scrollNext(), 4000);
    };

    emblaApi.on("settle", scheduleNext);
    scheduleNext();
    return () => {
      window.clearTimeout(timer);
      emblaApi.off("settle", scheduleNext);
    };
  }, [emblaApi, paused, reducedMotion, people.length]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      emblaApi?.scrollNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      emblaApi?.scrollPrev();
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (
      !(event.relatedTarget instanceof Node) ||
      !event.currentTarget.contains(event.relatedTarget)
    ) {
      setFocused(false);
    }
  };

  if (people.length === 0) return null;

  return (
    <section className="section-padding" aria-label={t("home.teacherSpotlight.heading")}>
      <div
        className="section-shell"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={handleBlur}
        onPointerDown={() => setTouching(true)}
        onPointerUp={() => setTouching(false)}
        onPointerCancel={() => setTouching(false)}
      >
        <SectionHeading title={t("home.teacherSpotlight.heading")} />
        <div
          ref={emblaRef}
          role="region"
          aria-roledescription="carousel"
          aria-label={t("componentUI.teacherSpotlight.regionLabel")}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="mt-8 overflow-hidden px-3 py-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <div className="flex touch-pan-y">
            {people.map((person, index) => {
              const isActive = index === activeIndex;
              const showDetails = reducedMotion || isActive;

              return (
                <div
                  key={person.id}
                  data-spotlight-slide
                  data-index={index}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} / ${people.length}: ${person.name}`}
                  className="min-w-0 flex-[0_0_78%] px-6 sm:flex-[0_0_48%] sm:px-7 lg:flex-[0_0_34%] lg:px-8"
                >
                  <motion.article
                    animate={{ scale: !reducedMotion && isActive ? 1.25 : 1 }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 260, damping: 24 }
                    }
                    className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-soft-md"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                      <Image
                        src={person.photo_url || "/person-placeholder.svg"}
                        alt={person.name}
                        fill
                        priority={index === 0}
                        sizes="(min-width: 1024px) 34vw, (min-width: 640px) 48vw, 78vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-5">
                      <p className="text-sm font-semibold text-secondary">{person.subject}</p>
                      <h3 className="mt-1 text-xl font-bold text-card-foreground">{person.name}</h3>
                      <AnimatePresence initial={false}>
                        {showDetails && (
                          <motion.div
                            key="details"
                            initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: reducedMotion ? 0 : 0.3 }}
                            className="overflow-hidden"
                          >
                            <p className="mt-2 text-sm text-muted-foreground">
                              {person.qualification}
                            </p>
                            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                              <div>
                                <dt className="text-muted-foreground">
                                  {t("componentUI.person.experience")}
                                </dt>
                                <dd className="font-semibold text-foreground">
                                  {person.experience_years}{" "}
                                  {t("componentUI.person.yearsExperience")}
                                </dd>
                              </div>
                              {person.students_taught !== undefined && (
                                <div>
                                  <dt className="text-muted-foreground">
                                    {t("componentUI.person.studentsTaught")}
                                  </dt>
                                  <dd className="font-semibold text-foreground">
                                    {person.students_taught.toLocaleString("en-IN")}
                                  </dd>
                                </div>
                              )}
                            </dl>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
