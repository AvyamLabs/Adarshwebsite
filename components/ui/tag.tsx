/** Usage: <Tag variant="gold">{label}</Tag> */

import type { ReactNode } from "react";

type TagProps = {
  children: ReactNode;
  variant?: "gold" | "teal" | "neutral";
};

const variantClasses = {
  gold: "bg-accent/20 text-primary",
  teal: "bg-secondary/10 text-secondary",
  neutral: "bg-muted text-muted-foreground",
};

export function Tag({ children, variant = "neutral" }: TagProps) {
  return (
    <span
      className={`inline-flex min-h-8 items-center rounded-full px-3 py-1 text-xs font-semibold ${variantClasses[variant]}`}
    >
      {children}
    </span>
  );
}
