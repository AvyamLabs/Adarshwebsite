/** Usage: <DrawLine className="absolute inset-y-0 left-0 h-full" /> */

"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import { useReducedMotionPreference } from "@/components/animations/use-reduced-motion";

type DrawLineProps = {
  className?: string;
  color?: string;
  strokeWidth?: number;
  path?: string;
};

export function DrawLine({
  className,
  color = "currentColor",
  strokeWidth = 2,
  path = "M 8 0 V 100",
}: DrawLineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 45%"],
  });
  const pathLength = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  return (
    <div ref={ref} aria-hidden="true" className={className}>
      <svg viewBox="0 0 16 100" preserveAspectRatio="none" className="h-full w-full">
        {reducedMotion ? (
          <path
            d={path}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
        ) : (
          <motion.path
            data-motion-draw
            d={path}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
            style={{ pathLength }}
          />
        )}
      </svg>
    </div>
  );
}
