"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

function DeleteSubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size="sm"
      variant="destructive"
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(`Delete ${label}? This action cannot be undone.`)) {
          event.preventDefault();
        }
      }}
    >
      {pending ? "Deleting..." : "Delete"}
    </Button>
  );
}

export function DeleteRecordButton({ label }: { label: string }) {
  return <DeleteSubmitButton label={label} />;
}
