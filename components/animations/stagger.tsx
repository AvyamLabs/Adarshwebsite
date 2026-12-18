/** Usage: <Stagger className="grid gap-4">{cards}</Stagger> */

"use client";

import { Children, type ReactNode, useRef } from "react";
import { motion, useInView } from "motion/react";
import { useReducedMotionPreference } from "@/components/animations/use-reduced-motion";

type StaggerProps = {
  children: ReactNode;
  className?: string;
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" as const },
  },
};

export function Stagger({ children, className }: StaggerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const reducedMotion = useReducedMotionPreference();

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
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
    >
      {Children.toArray(children).map((child, index) => (
        <motion.div key={index} data-motion-reveal variants={itemVariants}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}
