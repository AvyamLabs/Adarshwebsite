/** Usage: <StatCounter value={1200} label={label} suffix="+" /> */

import { CountUp } from "@/components/animations/count-up";

type StatCounterProps = {
  value: number;
  label: string;
  suffix?: string;
  prefix?: string;
};

export function StatCounter({ value, label, suffix = "", prefix = "" }: StatCounterProps) {
  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-card p-6 text-center shadow-soft-sm">
      <data value={value} className="block text-fluid-2xl font-bold tabular-nums text-primary">
        <CountUp value={value} prefix={prefix} suffix={suffix} />
      </data>
      <p className="mt-2 text-sm font-medium text-muted-foreground">{label}</p>
    </div>
  );
}
