import { Suspense, type ReactNode } from "react";

export function AsyncPageBoundary({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div aria-hidden="true" className="min-h-[60vh] bg-background" />}>
      {children}
    </Suspense>
  );
}
