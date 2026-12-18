/** Usage: <Timeline items={milestones} /> */

import type { TimelineItem } from "@/types";
import { DrawLine } from "@/components/animations/draw-line";
import { FadeUp } from "@/components/animations/fade-up";

type TimelineProps = {
  items: TimelineItem[];
};

export function Timeline({ items }: TimelineProps) {
  return (
    <ol className="relative space-y-8 sm:space-y-10">
      <DrawLine className="absolute top-0 bottom-0 left-0 h-full w-4 text-border" />
      {items.map((item) => (
        <li key={item.id} className="relative pl-9">
          <span
            aria-hidden="true"
            className="absolute top-1 left-0 size-4 rounded-full border-4 border-background bg-accent ring-2 ring-accent/30"
          />
          <FadeUp>
            <time className="text-sm font-bold text-secondary">{item.date}</time>
            <h3 className="mt-1 text-lg font-bold text-foreground">{item.title}</h3>
            <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          </FadeUp>
        </li>
      ))}
    </ol>
  );
}
