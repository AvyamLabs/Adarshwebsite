/** Usage: <PersonCard person={person} variant="grid" /> */

import Image from "next/image";
import { useTranslations } from "next-intl";
import type { Person } from "@/types";

type PersonCardProps = {
  person: Person;
  variant?: "spotlight" | "grid" | "compact";
  message?: string;
};

export function PersonCard({ person, variant = "grid", message }: PersonCardProps) {
  const t = useTranslations("componentUI.person");
  const compact = variant === "compact";
  const spotlight = variant === "spotlight";

  return (
    <article
      className={`group overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-soft-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-soft-md ${
        compact ? "flex items-center gap-4 p-4" : ""
      } ${spotlight ? "md:grid md:grid-cols-[0.85fr_1.15fr]" : ""}`}
    >
      <div
        className={`relative overflow-hidden bg-muted ${
          compact
            ? "size-20 shrink-0 rounded-full"
            : spotlight
              ? "aspect-[4/3] md:aspect-auto"
              : "aspect-[4/3]"
        }`}
      >
        <Image
          src={person.photo_url || "/person-placeholder.svg"}
          alt={person.name}
          fill
          sizes={
            compact
              ? "80px"
              : spotlight
                ? "(min-width: 768px) 40vw, 100vw"
                : "(min-width: 768px) 33vw, 100vw"
          }
          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
      </div>
      <div className={compact ? "min-w-0" : "p-5"}>
        <p className="text-sm font-semibold text-secondary">
          {person.subject || t(`categories.${person.category}`)}
        </p>
        <h3 className={`mt-1 font-bold text-card-foreground ${spotlight ? "text-2xl" : "text-lg"}`}>
          {person.name}
        </h3>
        {!compact && (
          <>
            <p className="mt-2 text-sm text-muted-foreground">{person.qualification}</p>
            <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <div>
                <dt className="sr-only">{t("experience")}</dt>
                <dd className="font-semibold text-foreground">
                  {person.experience_years}{" "}
                  <span className="font-normal text-muted-foreground">{t("yearsExperience")}</span>
                </dd>
              </div>
              {person.students_taught !== undefined && (
                <div>
                  <dt className="sr-only">{t("studentsTaught")}</dt>
                  <dd className="font-semibold text-foreground">
                    {person.students_taught.toLocaleString("en-IN")}{" "}
                    <span className="font-normal text-muted-foreground">{t("studentsTaught")}</span>
                  </dd>
                </div>
              )}
            </dl>
            {spotlight && (
              <p className="mt-4 leading-relaxed text-muted-foreground">{message ?? person.bio}</p>
            )}
          </>
        )}
      </div>
    </article>
  );
}
