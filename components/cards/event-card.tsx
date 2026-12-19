/** Usage: <EventCard event={activity} /> */

import { CalendarDays } from "lucide-react";
import Image from "next/image";
import type { Activity } from "@/types";

type EventCardProps = {
  event: Activity;
};

export function EventCard({ event }: EventCardProps) {
  return (
    <article className="group flex overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-soft-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-soft-md">
      <div className="relative hidden w-2/5 shrink-0 overflow-hidden bg-muted sm:block">
        <Image
          src={event.cover_url || "/school-placeholder.svg"}
          alt={event.title}
          fill
          sizes="(min-width: 640px) 40vw, 100vw"
          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 items-start gap-4 p-5">
        <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-accent/15 text-primary">
          <CalendarDays aria-hidden="true" className="size-5" />
        </span>
        <div>
          <time dateTime={event.date} className="text-sm font-semibold text-secondary">
            {event.date}
          </time>
          <h3 className="mt-1 text-lg font-bold text-card-foreground">{event.title}</h3>
          <p className="mt-2 leading-relaxed text-muted-foreground">{event.description}</p>
        </div>
      </div>
    </article>
  );
}
