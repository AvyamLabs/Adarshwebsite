/** Usage: <WordReveal text={headline} delay={0.1} /> */

"use client";

import { motion } from "motion/react";
import { useReducedMotionPreference } from "@/components/animations/use-reduced-motion";

type WordRevealProps = {
  text: string;
  className?: string;
  delay?: number;
};

export function WordReveal({ text, className, delay = 0 }: WordRevealProps) {
  const reducedMotion = useReducedMotionPreference();

  if (reducedMotion) return <span className={className}>{text}</span>;

  const words = text.trim().split(/\s+/).filter(Boolean);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex flex-wrap">
        {words.map((word, index) => (
          <span key={`${word}-${index}`} className="mr-[0.25em] inline-flex overflow-hidden pb-[0.08em]">
            <motion.span
              data-motion-reveal
              initial={{ opacity: 0, y: "110%" }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: delay + index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="inline-block"
            >
              {word}
            </motion.span>
          </span>
        ))}
      </span>
    </span>
  );
}
