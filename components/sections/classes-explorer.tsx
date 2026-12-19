"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { BookOpen, Download, UsersRound } from "lucide-react";
import { PersonCard } from "@/components/cards/person-card";
import { TreeNode } from "@/components/sections/tree-node";
import { safeHttpUrl } from "@/lib/url";
import type { ClassNode, Person } from "@/types";

type ClassesExplorerProps = {
  people: Person[];
  classTree: ClassNode[];
};

const gradeLabelKeys: Record<
  number,
  "tree.grades.std9" | "tree.grades.std10" | "tree.grades.std11" | "tree.grades.std12"
> = {
  9: "tree.grades.std9",
  10: "tree.grades.std10",
  11: "tree.grades.std11",
  12: "tree.grades.std12",
};

const streamLabelKeys: Record<
  string,
  | "tree.streams.science"
  | "tree.streams.commerce"
  | "tree.streams.arts"
  | "tree.streams.groupA"
  | "tree.streams.groupB"
> = {
  Science: "tree.streams.science",
  Commerce: "tree.streams.commerce",
  Arts: "tree.streams.arts",
  "Group A - Mathematics": "tree.streams.groupA",
  "Group B - Biology": "tree.streams.groupB",
};

const subjectLabelKeys = {
  English: "tree.subjects.english",
  Gujarati: "tree.subjects.gujarati",
  Mathematics: "tree.subjects.mathematics",
  Science: "tree.subjects.science",
  "Social Science": "tree.subjects.socialScience",
  Sanskrit: "tree.subjects.sanskrit",
  Physics: "tree.subjects.physics",
  Chemistry: "tree.subjects.chemistry",
  Biology: "tree.subjects.biology",
  Accountancy: "tree.subjects.accountancy",
  "Business Studies": "tree.subjects.businessStudies",
  Statistics: "tree.subjects.statistics",
  History: "tree.subjects.history",
  Geography: "tree.subjects.geography",
  Sociology: "tree.subjects.sociology",
} as const;

function findNode(nodes: ClassNode[], id: string): ClassNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    const childMatch = node.children ? findNode(node.children, id) : undefined;
    if (childMatch) return childMatch;
  }
  return undefined;
}

function normalizeSubject(value: string) {
  return value.trim().toLocaleLowerCase();
}

export function ClassesExplorer({ people, classTree }: ClassesExplorerProps) {
  const t = useTranslations("classesPage");
  const [selectedId, setSelectedId] = useState<string>();
  const selectedNode = useMemo(
    () => (selectedId ? findNode(classTree, selectedId) : undefined),
    [classTree, selectedId],
  );

  const getLabel = (node: ClassNode) => {
    if (node.kind === "grade") {
      const gradeLevel = node.grade_level ?? Number(node.title.match(/\d+/)?.[0]);
      const key = gradeLabelKeys[gradeLevel];
      return key ? t(key) : node.title;
    }

    const key =
      node.kind === "stream"
        ? streamLabelKeys[node.title]
        : subjectLabelKeys[node.title as keyof typeof subjectLabelKeys];
    return key ? t(key) : node.title;
  };

  const selectedTeachers = useMemo(() => {
    if (!selectedNode) return [];
    const mappedSubjects: Record<string, string[]> = {
      Science: ["physics", "chemistry", "biology"],
      "Social Science": ["social studies"],
    };
    const subjectNames = mappedSubjects[selectedNode.title] ?? [selectedNode.title];
    return people.filter(
      (person) =>
        person.is_active &&
        person.subject &&
        subjectNames.some(
          (subject) => normalizeSubject(person.subject ?? "") === normalizeSubject(subject),
        ),
    );
  }, [people, selectedNode]);

  const higherSecondary = classTree.filter(
    (node) => (node.grade_level ?? Number(node.title.match(/\d+/)?.[0])) > 10,
  );
  const secondary = classTree.filter(
    (node) => (node.grade_level ?? Number(node.title.match(/\d+/)?.[0])) <= 10,
  );

  return (
    <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
      <div className="space-y-10">
        <section aria-labelledby="higher-secondary-heading">
          <h2
            id="higher-secondary-heading"
            className="mb-4 text-fluid-xl font-bold tracking-tight text-primary"
          >
            {t("groups.higherSecondary")}
          </h2>
          <div className="space-y-3">
            {higherSecondary.map((node) => (
              <TreeNode
                key={node.id}
                node={node}
                selectedId={selectedId}
                onSelect={(subject) => setSelectedId(subject.id)}
                getLabel={getLabel}
                expandLabel={t("tree.expand")}
                collapseLabel={t("tree.collapse")}
                selectLabel={t("tree.selectSubject")}
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="secondary-heading">
          <h2
            id="secondary-heading"
            className="mb-4 text-fluid-xl font-bold tracking-tight text-primary"
          >
            {t("groups.secondary")}
          </h2>
          <div className="space-y-3">
            {secondary.map((node) => (
              <TreeNode
                key={node.id}
                node={node}
                selectedId={selectedId}
                onSelect={(subject) => setSelectedId(subject.id)}
                getLabel={getLabel}
                expandLabel={t("tree.expand")}
                collapseLabel={t("tree.collapse")}
                selectLabel={t("tree.selectSubject")}
              />
            ))}
          </div>
        </section>
      </div>

      <aside
        aria-label={t("detail.panelLabel")}
        className="rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-soft-sm sm:p-6 lg:sticky lg:top-24"
      >
        {selectedNode ? (
          <>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-secondary">
              {t("detail.subjectLabel")}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-primary">{getLabel(selectedNode)}</h2>

            <section className="mt-6" aria-labelledby="subject-teachers-heading">
              <h3
                id="subject-teachers-heading"
                className="flex items-center gap-2 font-semibold text-foreground"
              >
                <UsersRound aria-hidden="true" className="size-5 text-secondary" />
                {t("detail.teachers")}
              </h3>
              {selectedTeachers.length > 0 ? (
                <div className="mt-3 space-y-3">
                  {selectedTeachers.map((person) => (
                    <PersonCard key={person.id} person={person} variant="compact" />
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {t("detail.noTeachers")}
                </p>
              )}
            </section>

            {(() => {
              const safeSyllabusUrl = safeHttpUrl(selectedNode.syllabus_url);
              return (
                safeSyllabusUrl && (
                  <a
                    href={safeSyllabusUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 py-2 font-semibold text-accent-foreground hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <Download aria-hidden="true" className="size-4" />
                    {t("detail.syllabus")}
                  </a>
                )
              );
            })()}

            <section
              className="mt-6 border-t border-border pt-5"
              aria-labelledby="timetable-heading"
            >
              <h3 id="timetable-heading" className="font-semibold text-foreground">
                {t("detail.timetable")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t("detail.timetablePending")}
              </p>
            </section>
          </>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <BookOpen aria-hidden="true" className="size-9 text-secondary" />
            <h2 className="mt-4 text-lg font-bold text-foreground">{t("detail.emptyTitle")}</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t("detail.emptyText")}
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
