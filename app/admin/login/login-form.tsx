"use client";

import { useActionState } from "react";
import { loginAction, type LoginActionState } from "@/app/admin/auth-actions";
import { Button } from "@/components/ui/button";

const initialState: LoginActionState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="admin-email" className="text-sm font-semibold text-foreground">
          Email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          className="mt-2 min-h-12 w-full rounded-xl border border-input bg-background px-4 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      <div>
        <label htmlFor="admin-password" className="text-sm font-semibold text-foreground">
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={128}
          className="mt-2 min-h-12 w-full rounded-xl border border-input bg-background px-4 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={isPending} className="min-h-12 w-full">
        {isPending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
