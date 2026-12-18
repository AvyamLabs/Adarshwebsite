"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { siteConfig } from "@/data/site";

function getWhatsAppHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : "https://wa.me/";
}

export function FloatingActions() {
  const t = useTranslations("layout");
  const reduceMotion = useReducedMotion();
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setShowBackToTop(window.scrollY > 400);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  const whatsappHref = getWhatsAppHref(siteConfig.contact.whatsappPhone);

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-center gap-3 sm:right-6 sm:bottom-6">
      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label={t("floating.whatsapp")}
        className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-full bg-[#1f8a50] text-white shadow-soft-md motion-safe:transition-transform motion-safe:hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <MessageCircle aria-hidden="true" className="size-5" />
      </a>
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            onClick={() =>
              window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" })
            }
            aria-label={t("floating.backToTop")}
            className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-soft-md motion-safe:transition-transform motion-safe:hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowUp aria-hidden="true" className="size-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
