"use client";

import { useState } from "react";
import { removeDemoContentAction } from "@/app/admin/demo-content/actions";
import { Button } from "@/components/ui/button";

export function RemoveDemoContentButton() {
  const [pending, setPending] = useState(false);

  return (
    <form
      action={removeDemoContentAction}
      onSubmit={(event) => {
        if (
          !window.confirm(
            "Permanently remove all remaining demo records and sample site settings? This cannot be undone.",
          )
        ) {
          event.preventDefault();
          return;
        }
        setPending(true);
      }}
    >
      <Button type="submit" variant="destructive" disabled={pending}>
        {pending ? "Removing demo content..." : "Remove all demo content"}
      </Button>
    </form>
  );
}
