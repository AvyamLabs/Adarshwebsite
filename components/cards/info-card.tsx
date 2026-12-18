/** Usage: <InfoCard icon={<BookOpen />} title={title} text={text} /> */

import type { ReactNode } from "react";

type InfoCardProps = {
  icon: ReactNode;
  title: string;
  text: string;
};

export function InfoCard({ icon, title, text }: InfoCardProps) {
  return (
    <article className="group rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-soft-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-soft-md">
      <div className="mb-5 inline-flex size-12 items-center justify-center rounded-2xl bg-accent/15 text-primary [&_svg]:size-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-card-foreground">{title}</h3>
      <p className="mt-3 leading-relaxed text-muted-foreground">{text}</p>
    </article>
  );
}
