/** Usage: <CountUp value={1200} suffix="+" /> */

"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useReducedMotionPreference } from "@/components/animations/use-reduced-motion";

type CountUpProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  locale?: string;
};

export function CountUp({
  value,
  prefix = "",
  suffix = "",
  duration = 1.5,
  locale = "en-IN",
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const reducedMotion = useReducedMotionPreference();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView || reducedMotion) return;

    let frame = 0;
    let startTime: number | undefined;
    const update = (time: number) => {
      if (startTime === undefined) startTime = time;
      const progress = Math.min((time - startTime) / (duration * 1000), 1);
      const easedProgress = 1 - (1 - progress) ** 3;
      setCount(Math.round(value * easedProgress));
      if (progress < 1) frame = window.requestAnimationFrame(update);
    };

    frame = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(frame);
  }, [duration, isInView, reducedMotion, value]);

  const displayValue = reducedMotion ? value : count;

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {displayValue.toLocaleString(locale)}
      {suffix}
    </span>
  );
}
