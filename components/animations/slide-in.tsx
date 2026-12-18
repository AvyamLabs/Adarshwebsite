/** Usage: <SlideIn from="left"><PhotoTextRow image={image} /></SlideIn> */

"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useReducedMotionPreference } from "@/components/animations/use-reduced-motion";

type SlideInProps = {
  children: ReactNode;
  from: "left" | "right";
  className?: string;
};

export function SlideIn({ children, from, className }: SlideInProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const reducedMotion = useReducedMotionPreference();
  const offset = from === "left" ? -24 : 24;

  if (reducedMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      data-motion-reveal
      className={className}
      initial={{ opacity: 0, x: offset }}
      animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: offset }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
