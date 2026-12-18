/** Usage: <PageTransition>{children}</PageTransition> */

"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";
import { useReducedMotionPreference } from "@/components/animations/use-reduced-motion";

type PageTransitionProps = {
  children: ReactNode;
  className?: string;
  transitionKey?: string | number;
};

export function PageTransition({ children, className, transitionKey }: PageTransitionProps) {
  const pathname = usePathname();
  const reducedMotion = useReducedMotionPreference();
  const key = transitionKey ?? pathname;

  if (reducedMotion) return <div className={className}>{children}</div>;

  return (
    <AnimatePresence initial={false} mode="wait">
      <motion.div
        key={key}
        data-motion-reveal
        className={className}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
