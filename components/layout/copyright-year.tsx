"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { siteConfig } from "@/data/site";

export function CopyrightYear() {
  const t = useTranslations("layout");
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setYear(new Date().getFullYear()));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <p>
      {year === null ? (
        <span aria-hidden="true">&nbsp;</span>
      ) : (
        t("footer.copyright", { year, school: siteConfig.name })
      )}
    </p>
  );
}
