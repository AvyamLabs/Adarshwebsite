import Link from "next/link";
import { LogOut, School, Settings } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { logoutAction } from "@/app/admin/auth-actions";
import { Button } from "@/components/ui/button";
import { requireAdminContext } from "@/lib/admin/auth";
import type { AdminRole } from "@/lib/admin/auth";
import { isSupabaseAuthConfigured } from "@/lib/supabase/server";

type AdminNavLink = {
  href: string;
  label: string;
  roles: readonly AdminRole[];
};

const adminRoles: readonly AdminRole[] = ["admin"];
const principalRoles: readonly AdminRole[] = ["admin", "principal"];
const allStaffRoles: readonly AdminRole[] = ["admin", "principal", "teacher", "editor"];
const postRoles: readonly AdminRole[] = ["admin", "principal", "teacher"];

const adminNavigation: AdminNavLink[] = [
  { href: "/admin", label: "Dashboard", roles: allStaffRoles },
  { href: "/admin/posts", label: "Blog posts", roles: postRoles },
  { href: "/admin/categories", label: "Blog categories", roles: adminRoles },
  { href: "/admin/team", label: "Our Team", roles: principalRoles },
  { href: "/admin/notices", label: "Notices", roles: ["admin", "principal", "editor"] },
  { href: "/admin/events", label: "Events & activities", roles: ["admin", "editor"] },
  { href: "/admin/gallery", label: "Gallery", roles: ["admin", "editor"] },
  { href: "/admin/classes", label: "Class tree", roles: adminRoles },
  { href: "/admin/testimonials", label: "Testimonials", roles: adminRoles },
  { href: "/admin/alumni", label: "Alumni", roles: adminRoles },
  { href: "/admin/messages", label: "Contact messages", roles: adminRoles },
  { href: "/admin/audit-logs", label: "Audit log", roles: adminRoles },
  { href: "/admin/settings", label: "Site settings", roles: adminRoles },
  { href: "/admin/demo-content", label: "Demo content", roles: adminRoles },
];

export const instant = false;

export default function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-muted/40 p-8 text-muted-foreground">
          Loading admin workspace...
        </div>
      }
    >
      <AuthenticatedAdminLayout>{children}</AuthenticatedAdminLayout>
    </Suspense>
  );
}

async function AuthenticatedAdminLayout({ children }: { children: ReactNode }) {
  await connection();
  if (!isSupabaseAuthConfigured()) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/40 p-6">
        <section className="max-w-lg rounded-2xl border border-border bg-background p-7 shadow-soft-md">
          <h1 className="text-2xl font-bold text-primary">Admin setup required</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Configure the public Supabase URL and anon key in the server environment before using
            admin authentication.
          </p>
        </section>
      </main>
    );
  }

  const { profile } = await requireAdminContext();
  const navigation = adminNavigation.filter((item) => item.roles.includes(profile.role));

  return (
    <div className="min-h-screen bg-muted/40 text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/admin" className="inline-flex items-center gap-2 font-bold text-primary">
            <School aria-hidden="true" className="size-5 text-secondary" />
            <span>Adarsh School Admin</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {profile.name} · {profile.role}
            </span>
            <Link
              href="/"
              className="hidden min-h-10 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex"
            >
              View site
            </Link>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-[90rem] lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="border-b border-border bg-background p-3 lg:border-r lg:border-b-0 lg:p-5">
          <nav aria-label="Admin navigation" className="flex gap-2 overflow-x-auto lg:flex-col">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-10 shrink-0 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <p className="mt-8 hidden items-center gap-2 px-3 text-xs text-muted-foreground lg:flex">
            <Settings aria-hidden="true" className="size-4" />
            Access is enforced by your account role and database policies.
          </p>
        </aside>
        <main className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
