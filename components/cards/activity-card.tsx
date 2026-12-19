/** Usage: <ActivityCard activity={activity} /> */

import Image from "next/image";
import type { Activity } from "@/types";

type ActivityCardProps = {
  activity: Activity;
};

export function ActivityCard({ activity }: ActivityCardProps) {
  return (
    <article className="group overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-soft-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-soft-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={activity.cover_url || "/school-placeholder.svg"}
          alt={activity.title}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
          <span className="font-semibold text-secondary">{activity.category}</span>
          <time dateTime={activity.date}>{activity.date}</time>
        </div>
        <h3 className="mt-3 text-lg font-bold text-card-foreground">{activity.title}</h3>
        <p className="mt-2 leading-relaxed text-muted-foreground">{activity.description}</p>
      </div>
    </article>
  );
}
