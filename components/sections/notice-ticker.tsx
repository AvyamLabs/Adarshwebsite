/** Usage: <NoticeTicker notices={notices} /> */

import { ArrowUpRight, Bell } from "lucide-react";
import { useTranslations } from "next-intl";
import { safeHttpUrl } from "@/lib/url";
import type { Notice } from "@/types";

type NoticeTickerProps = {
  notices: Notice[];
};

export function NoticeTicker({ notices }: NoticeTickerProps) {
  const t = useTranslations("componentUI.notices");
  if (notices.length === 0) return null;

  const items = [...notices, ...notices];

  return (
    <section
      aria-label={t("regionLabel")}
      className="group flex min-h-12 items-center overflow-hidden bg-primary text-primary-foreground"
    >
      <span className="z-10 flex min-h-12 shrink-0 items-center gap-2 bg-primary px-4 font-semibold text-accent shadow-[8px_0_16px_rgba(18,38,74,0.2)]">
        <Bell aria-hidden="true" className="size-4" />
        <span className="sr-only">{t("regionLabel")}</span>
      </span>
      <ul className="notice-ticker-track flex w-max items-center group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]">
        {items.map((notice, index) => {
          const safeFileUrl = safeHttpUrl(notice.file_url);
          return (
            <li
              key={`${notice.id}-${index}`}
              aria-hidden={index >= notices.length ? true : undefined}
              className="flex items-center gap-3 px-6 text-sm"
            >
              {safeFileUrl ? (
                <a
                  href={safeFileUrl}
                  className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <time dateTime={notice.date}>{notice.date}</time>
                  <span>{notice.title}</span>
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              ) : (
                <span className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap">
                  <time dateTime={notice.date}>{notice.date}</time>
                  <span>{notice.title}</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
