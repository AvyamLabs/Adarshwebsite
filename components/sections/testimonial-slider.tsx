/** Usage: <TestimonialSlider testimonials={testimonials} /> */

"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useReducedMotionPreference } from "@/components/animations/use-reduced-motion";
import type { Testimonial } from "@/types";

type TestimonialSliderProps = {
  testimonials: Testimonial[];
};

export function TestimonialSlider({ testimonials }: TestimonialSliderProps) {
  const t = useTranslations("componentUI.testimonials");
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotionPreference();
  const active = testimonials[activeIndex % testimonials.length];

  useEffect(() => {
    if (reducedMotion || testimonials.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % testimonials.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [reducedMotion, testimonials.length]);

  if (!active) return null;

  return (
    <section aria-label={t("regionLabel")} className="mx-auto max-w-3xl text-center">
      <AnimatePresence mode="wait" initial={false}>
        <motion.blockquote
          key={active.id}
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: reducedMotion ? 0 : 0.3, ease: "easeOut" }}
        >
          <span aria-hidden="true" className="text-6xl font-bold leading-none text-accent">
            &ldquo;
          </span>
          <p className="text-fluid-lg leading-relaxed text-foreground">{active.text}</p>
          <footer className="mt-7 flex flex-col items-center">
            <div className="relative size-16 overflow-hidden rounded-full bg-muted">
              <Image
                src={active.photo_url || "/person-placeholder.svg"}
                alt=""
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <cite className="mt-3 not-italic">
              <span className="block font-bold text-foreground">{active.name}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{active.role}</span>
            </cite>
          </footer>
        </motion.blockquote>
      </AnimatePresence>
      {testimonials.length > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {testimonials.map((testimonial, index) => (
            <button
              key={testimonial.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={t("showItem", { number: index + 1 })}
              aria-current={index === activeIndex ? "true" : undefined}
              className={`min-h-11 min-w-11 rounded-full p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`}
            >
              <span
                aria-hidden="true"
                className={`block h-2 rounded-full transition-all ${
                  index === activeIndex ? "w-8 bg-accent" : "w-2 bg-border"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
