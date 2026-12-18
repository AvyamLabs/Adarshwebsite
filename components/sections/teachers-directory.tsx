"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { PersonCard } from "@/components/cards/person-card";
import { CategoryChips } from "@/components/ui/category-chips";
import { SearchInput } from "@/components/ui/search-input";
import { Stagger } from "@/components/animations/stagger";
import type { Person, PersonCategory } from "@/types";

type TeachersDirectoryProps = {
  people: Person[];
};

const staffCategories: Exclude<PersonCategory, "principal">[] = [
  "higher_secondary",
  "secondary",
  "clerical",
  "helper",
];

export function TeachersDirectory({ people }: TeachersDirectoryProps) {
  const t = useTranslations("teachers");
  const tPerson = useTranslations("componentUI.person");
  const tPrincipal = useTranslations("about.principal");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");

  const categories = [
    { id: "all", label: t("filters.all") },
    ...(["principal", ...staffCategories] as PersonCategory[]).map((id) => ({
      id,
      label: id === "helper" ? t("filters.helpers") : tPerson(`categories.${id}`),
    })),
  ];
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const matchesQuery = (person: Person) =>
    `${person.name} ${person.subject ?? ""}`.toLocaleLowerCase().includes(normalizedQuery);

  const principal = people.find((person) => person.category === "principal");
  const showPrincipal =
    !!principal && (category === "all" || category === "principal") && matchesQuery(principal);
  const staffGroups = useMemo(
    () =>
      staffCategories
        .filter((staffCategory) => category === "all" || category === staffCategory)
        .map((staffCategory) => ({
          category: staffCategory,
          people: people.filter(
            (person) =>
              person.category === staffCategory &&
              `${person.name} ${person.subject ?? ""}`
                .toLocaleLowerCase()
                .includes(normalizedQuery),
          ),
        }))
        .filter((group) => group.people.length > 0),
    [category, normalizedQuery, people],
  );
  const hasResults = showPrincipal || staffGroups.length > 0;

  return (
    <div>
      <div className="mt-8 flex flex-col gap-5">
        <CategoryChips
          categories={categories}
          value={category}
          onChange={setCategory}
          ariaLabel={t("filters.label")}
        />
        <SearchInput
          value={query}
          onChange={setQuery}
          label={t("search.label")}
          placeholder={t("search.placeholder")}
        />
      </div>

      <div className="mt-12 space-y-14">
        {showPrincipal && principal && (
          <section aria-labelledby="featured-principal-heading">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-secondary">
              {t("principal.eyebrow")}
            </p>
            <h2
              id="featured-principal-heading"
              className="mt-2 text-fluid-xl font-bold tracking-tight text-primary"
            >
              {t("principal.title")}
            </h2>
            <div className="mt-6 max-w-5xl">
              <PersonCard person={principal} variant="spotlight" message={tPrincipal("message")} />
            </div>
          </section>
        )}

        {staffGroups.map((group) => (
          <section key={group.category} aria-labelledby={`staff-${group.category}-heading`}>
            <h2
              id={`staff-${group.category}-heading`}
              className="text-fluid-xl font-bold tracking-tight text-primary"
            >
              {group.category === "helper"
                ? t("filters.helpers")
                : tPerson(`categories.${group.category}`)}
            </h2>
            <Stagger className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {group.people.map((person) => (
                <PersonCard key={person.id} person={person} variant="grid" />
              ))}
            </Stagger>
          </section>
        ))}
      </div>

      {!hasResults && (
        <p role="status" className="mt-12 rounded-[var(--radius-card)] bg-muted p-6 text-center">
          {t("search.noResults")}
        </p>
      )}
    </div>
  );
}
