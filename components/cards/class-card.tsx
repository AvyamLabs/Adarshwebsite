/** Usage: <ClassCard classNode={classNode} /> */

import { ArrowUpRight, BookOpen } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { ClassNode } from "@/types";

type ClassCardProps = {
  classNode: ClassNode;
  onSelect?: (node: ClassNode) => void;
};

export function ClassCard({ classNode, onSelect }: ClassCardProps) {
  const content = (
    <>
      <span className="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-secondary/10 text-secondary">
        <BookOpen aria-hidden="true" className="size-6" />
      </span>
      <span className="flex items-start justify-between gap-3">
        <span>
          <span className="block text-lg font-bold text-card-foreground">{classNode.title}</span>
          {classNode.description && (
            <span className="mt-2 block text-sm leading-relaxed text-muted-foreground">
              {classNode.description}
            </span>
          )}
        </span>
        <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-secondary" />
      </span>
    </>
  );
  const className =
    "group flex h-full flex-col rounded-[var(--radius-card)] border border-border bg-card p-6 text-left shadow-soft-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-soft-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return onSelect ? (
    <button type="button" className={className} onClick={() => onSelect(classNode)}>
      {content}
    </button>
  ) : (
    <Link className={className} href={`/classes#${encodeURIComponent(classNode.id)}`}>
      {content}
    </Link>
  );
}
