/** Usage: <ScrollCue href="#welcome" label={scrollLabel} /> */

"use client";

import { motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useReducedMotionPreference } from "@/components/animations/use-reduced-motion";

type ScrollCueProps = {
  href: string;
  label: string;
};

const className =
  "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function ScrollCue({ href, label }: ScrollCueProps) {
  const reducedMotion = useReducedMotionPreference();

  if (reducedMotion) {
    return (
      <a href={href} className={className}>
        {label}
        <ChevronDown aria-hidden="true" className="size-4" />
      </a>
    );
  }

  return (
    <motion.a
      href={href}
      className={className}
      animate={{ y: [0, 7, 0] }}
      transition={{ duration: 1.5, ease: "easeInOut", repeat: Infinity }}
    >
      {label}
      <ChevronDown aria-hidden="true" className="size-4" />
    </motion.a>
  );
}
