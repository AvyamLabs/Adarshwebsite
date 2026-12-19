/** Usage: <HomeHero headline={headline} imageSrc={imageUrl} /> */

import { Link } from "@/i18n/navigation";
import { FadeUp } from "@/components/animations/fade-up";
import { KenBurnsImage } from "@/components/animations/ken-burns-image";
import { ScrollCue } from "@/components/animations/scroll-cue";
import { WordReveal } from "@/components/animations/word-reveal";

type HomeHeroProps = {
  eyebrow: string;
  headline: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  exploreLabel: string;
  tourLabel: string;
  scrollLabel: string;
};

export function HomeHero({
  eyebrow,
  headline,
  description,
  imageSrc,
  imageAlt,
  exploreLabel,
  tourLabel,
  scrollLabel,
}: HomeHeroProps) {
  return (
    <section
      data-hero
      aria-labelledby="home-hero-title"
      className="hero-section relative isolate flex min-h-[min(820px,88svh)] items-center overflow-hidden bg-primary text-white"
    >
      <KenBurnsImage
        src={imageSrc}
        alt={imageAlt}
        sizes="100vw"
        className="absolute inset-0 -z-20 h-full w-full"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b1c39]/90 via-[#0b1c39]/65 to-[#0b1c39]/20"
      />
      <div className="section-shell relative py-24 sm:py-32">
        <div className="max-w-3xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-accent sm:text-base">
            {eyebrow}
          </p>
          <h1
            id="home-hero-title"
            className="max-w-3xl text-5xl leading-[1.05] font-bold tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            <WordReveal text={headline} />
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">
            {description}
          </p>
          <FadeUp delay={0.25} className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/classes"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground shadow-soft-md transition-colors hover:bg-white hover:text-[#0b1c39] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              {exploreLabel}
            </Link>
            <a
              href="#welcome"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/65 bg-white/10 px-6 py-3 font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              {tourLabel}
            </a>
          </FadeUp>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-5 flex justify-center sm:bottom-8">
        <ScrollCue href="#welcome" label={scrollLabel} />
      </div>
    </section>
  );
}
