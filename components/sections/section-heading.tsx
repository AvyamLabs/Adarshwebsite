/** Usage: <SectionHeading eyebrow={eyebrow} title={title} align="center" /> */

import { FadeUp } from "@/components/animations/fade-up";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center" | "right";
  titleSize?: "default" | "large";
  fullWidth?: boolean;
};

const alignmentClasses = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const titleSizeClasses = {
  default: "text-fluid-2xl",
  large: "text-4xl leading-tight sm:text-5xl lg:text-6xl",
};

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  titleSize = "default",
  fullWidth = false,
}: SectionHeadingProps) {
  return (
    <FadeUp className={fullWidth ? "w-full" : "mx-auto max-w-3xl"}>
      <header className={alignmentClasses[align]}>
        {eyebrow && (
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-secondary">
            {eyebrow}
          </p>
        )}
        <h2 className={`${titleSizeClasses[titleSize]} font-bold tracking-tight text-primary`}>
          {title}
        </h2>
        {subtitle && (
          <p className="mt-4 text-fluid-base leading-relaxed text-muted-foreground">{subtitle}</p>
        )}
      </header>
    </FadeUp>
  );
}
