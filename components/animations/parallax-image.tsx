/** Usage: <ParallaxImage src={image.src} alt={image.alt} className="aspect-video" /> */

"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotionPreference } from "@/components/animations/use-reduced-motion";

type ParallaxImageProps = {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  style?: CSSProperties;
};

export function ParallaxImage({
  src,
  alt,
  className,
  imageClassName,
  sizes = "100vw",
  style,
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    const container = containerRef.current;
    const image = imageRef.current;
    const hardwareConcurrency = navigator.hardwareConcurrency ?? 0;
    const lowEndDevice = hardwareConcurrency <= 4;

    if (!container || !image || reducedMotion || lowEndDevice) return;

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.fromTo(
        image,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    }, container);

    return () => context.revert();
  }, [reducedMotion, src]);

  return (
    <div
      ref={containerRef}
      data-parallax-image
      className={`relative overflow-hidden ${className ?? ""}`}
      style={style}
    >
      <Image
        ref={imageRef}
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className={`object-cover ${imageClassName ?? ""}`}
      />
    </div>
  );
}
