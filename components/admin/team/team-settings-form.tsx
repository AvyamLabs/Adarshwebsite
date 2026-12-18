"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { teamSettingsSchema, type TeamSettingsValues } from "@/lib/admin/team-schema";
import { saveTeamSettingsAction } from "@/app/admin/team/actions";

export function TeamSettingsForm({ average }: { average: number }) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState("");
  const form = useForm<TeamSettingsValues>({
    resolver: zodResolver(teamSettingsSchema),
    defaultValues: { avg_students_per_year: average },
  });
  const error = form.formState.errors.avg_students_per_year?.message;

  const submit = form.handleSubmit((values) => {
    setStatus("");
    startTransition(async () => {
      const result = await saveTeamSettingsAction(values);
      setStatus(result.error ?? "Calculation setting saved.");
    });
  });

  return (
    <form
      onSubmit={submit}
      className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-soft-sm sm:p-7"
    >
      <label className="block text-sm font-semibold">
        Average students taught per teaching year
        <input
          {...form.register("avg_students_per_year", { valueAsNumber: true })}
          type="number"
          min={1}
          max={10000}
          required
          className="mt-2 min-h-11 w-full rounded-lg border border-input bg-background px-3 font-normal"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {status && (
        <p role={status.includes("saved") ? "status" : "alert"} className="text-sm text-secondary">
          {status}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save calculation"}
      </Button>
    </form>
  );
}
