import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowDownToLine, Bell, Pin } from "lucide-react";
import { AsyncPageBoundary } from "@/components/layout/async-page-boundary";
import { PageBanner } from "@/components/layout/page-banner";
import { SectionHeading } from "@/components/sections/section-heading";
import { getNotices } from "@/lib/data/live";
import { safeHttpUrl } from "@/lib/url";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("noticesPage.metadata");
  return {
    title: t("title"),
    description: t("description"),
    openGraph: { title: t("title"), description: t("description"), type: "website" },
  };
}

const noticeTitleKeyById: Record<string, string> = {
  "notice-01": "items.assessment",
  "notice-02": "items.parentMeeting",
  "notice-03": "items.schoolHours",
  "notice-04": "items.sportsRegistration",
  "notice-05": "items.holidayCalendar",
};

export default function NoticesPage() {
  return (
    <AsyncPageBoundary>
      <NoticesPageContent />
    </AsyncPageBoundary>
  );
}

async function NoticesPageContent() {
  const [t, locale, noticesResult] = await Promise.all([
    getTranslations("noticesPage"),
    getLocale(),
    getNotices(),
  ]);
  const notices = noticesResult.data;
  const sortedNotices = [...notices].sort(
    (first, second) =>
      Number(second.is_pinned) - Number(first.is_pinned) || second.date.localeCompare(first.date),
  );

  return (
    <>
      <PageBanner
        title={t("bannerTitle")}
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.current") },
        ]}
      />
      <main>
        <section className="section-shell section-padding">
          <SectionHeading
            title={t("intro.title")}
            subtitle={t("intro.subtitle")}
            align="left"
            titleSize="large"
            fullWidth
          />
          <ul className="mt-10 space-y-4">
            {sortedNotices.map((notice) => {
              const date = new Intl.DateTimeFormat(locale, {
                dateStyle: "long",
                timeZone: "UTC",
              }).format(new Date(`${notice.date}T00:00:00Z`));

              return (
                <li
                  key={notice.id}
                  className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-soft-sm sm:flex-row sm:items-center sm:justify-between sm:p-6"
                >
                  <div className="flex gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                      {notice.is_pinned ? (
                        <Pin aria-hidden="true" className="size-5" />
                      ) : (
                        <Bell aria-hidden="true" className="size-5" />
                      )}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <time
                          dateTime={notice.date}
                          className="text-sm font-medium text-muted-foreground"
                        >
                          {date}
                        </time>
                        {notice.is_pinned && (
                          <span className="text-xs font-bold uppercase tracking-wide text-secondary">
                            {t("pinned")}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1 text-lg font-bold text-foreground">
                        {noticesResult.source === "supabase" || !noticeTitleKeyById[notice.id]
                          ? notice.title
                          : t(noticeTitleKeyById[notice.id])}
                      </h2>
                    </div>
                  </div>
                  {(() => {
                    const safeFileUrl = safeHttpUrl(notice.file_url);
                    return (
                      safeFileUrl && (
                        <a
                          href={safeFileUrl}
                          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <ArrowDownToLine aria-hidden="true" className="size-4" />
                          {t("download")}
                        </a>
                      )
                    );
                  })()}
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </>
  );
}
