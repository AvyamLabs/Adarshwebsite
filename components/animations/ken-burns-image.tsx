/** Usage: <KenBurnsImage src={imageUrl} alt={imageAlt} className="absolute inset-0" /> */

"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useReducedMotionPreference } from "@/components/animations/use-reduced-motion";

type KenBurnsImageProps = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
};

export function KenBurnsImage({ src, alt, className, sizes = "100vw" }: KenBurnsImageProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    const image = imageRef.current;
    const hardwareConcurrency = navigator.hardwareConcurrency ?? 0;
    if (!image || reducedMotion || hardwareConcurrency <= 4) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        image,
        { scale: 1.02 },
        {
          scale: 1.12,
          duration: 24,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        },
      );
    }, image);

    return () => context.revert();
  }, [reducedMotion, src]);

  return (
    <div className={`relative overflow-hidden ${className ?? ""}`}>
      <Image
        ref={imageRef}
        src={src}
        alt={alt}
        fill
        priority
        sizes={sizes}
        className="object-cover"
      />
    </div>
  );
}
