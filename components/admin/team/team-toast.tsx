"use client";

import { useEffect, useState } from "react";

const toastMessages: Record<string, string> = {
  created: "Staff profile added.",
  updated: "Staff profile updated.",
  deleted: "Staff profile deleted.",
  "photo-cleanup": "Profile saved, but the replaced photo could not be removed.",
  "delete-cleanup": "Profile deleted, but its photo could not be removed.",
};

export function TeamToast({ kind }: { kind?: string }) {
  const message = kind ? toastMessages[kind] : undefined;
  const [visible, setVisible] = useState(Boolean(message));

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setVisible(false), 4000);
    return () => window.clearTimeout(timer);
  }, [message]);

  if (!message || !visible) return null;

  return (
    <p
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-border bg-card px-5 py-3 text-sm font-medium text-card-foreground shadow-soft-lg"
    >
      {message}
    </p>
  );
}
