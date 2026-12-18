import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type PageBannerProps = {
  title: string;
  breadcrumbs: BreadcrumbItem[];
  backgroundImage?: string;
  size?: "default" | "large";
};

export function PageBanner({
  title,
  breadcrumbs,
  backgroundImage,
  size = "large",
}: PageBannerProps) {
  const t = useTranslations("layout");
  const spacing =
    size === "large" ? "pt-36 pb-20 sm:pb-24 lg:pb-28" : "pt-32 pb-16 sm:pb-20 lg:pb-24";
  const titleSize =
    size === "large" ? "text-5xl leading-tight sm:text-6xl lg:text-7xl" : "text-fluid-2xl";

  return (
    <section className="relative isolate overflow-hidden bg-primary text-primary-foreground">
      {backgroundImage && (
        <>
          <Image src={backgroundImage} alt="" fill sizes="100vw" className="-z-20 object-cover" />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-r from-[#12264a]/90 to-[#12264a]/55"
          />
        </>
      )}
      <div className={`section-shell relative ${spacing}`}>
        <nav aria-label={t("breadcrumbLabel")} className="mb-4">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-primary-foreground/75">
            {breadcrumbs.map((item, index) => (
              <li key={`${item.label}-${index}`} className="flex items-center gap-2">
                {index > 0 && <ChevronRight aria-hidden="true" className="size-4" />}
                {item.href && index < breadcrumbs.length - 1 ? (
                  <Link
                    href={item.href}
                    className="rounded-sm transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span aria-current={index === breadcrumbs.length - 1 ? "page" : undefined}>
                    {item.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className={`max-w-3xl ${titleSize} font-bold tracking-tight`}>{title}</h1>
      </div>
    </section>
  );
}
