"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    const lenis = new Lenis({
      content: document.body,
      duration: 1.1,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1,
    });
    gsap.registerPlugin(ScrollTrigger);
    const updateScrollTrigger = () => ScrollTrigger.update();
    const unsubscribeScroll = lenis.on("scroll", updateScrollTrigger);
    lenisRef.current = lenis;

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = window.requestAnimationFrame(raf);
    };
    frame = window.requestAnimationFrame(raf);

    const onPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };
    reducedMotion.addEventListener("change", onPreferenceChange);

    return () => {
      window.cancelAnimationFrame(frame);
      unsubscribeScroll();
      reducedMotion.removeEventListener("change", onPreferenceChange);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return children;
}
