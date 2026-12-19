import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight, Bell, BookOpen, Image as ImageIcon, Mail, UsersRound } from "lucide-react";
import { requireAdminContext } from "@/lib/admin/auth";

function assertQuery(label: string, error: { code?: string; message: string } | null) {
  if (error) {
    console.error(`Admin dashboard query failed for ${label} (${error.code ?? "unknown"}).`);
    throw new Error(`Could not load the dashboard ${label}.`);
  }
}

export const instant = false;

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading dashboard...</p>}>
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  await connection();
  const { supabase, profile, user } = await requireAdminContext();
  const staffQuery = supabase.from("staff").select("id", { count: "exact", head: true });
  const postsQuery = supabase.from("posts").select("id", { count: "exact", head: true });
  const noticesQuery = supabase.from("notices").select("id", { count: "exact", head: true });

  const [staffResult, postsResult, noticesResult] = await Promise.all([
    staffQuery,
    profile.role === "teacher" ? postsQuery.eq("author_id", user.id) : postsQuery,
    noticesQuery,
  ]);
  assertQuery("staff", staffResult.error);
  assertQuery("posts", postsResult.error);
  assertQuery("notices", noticesResult.error);

  let galleryCount = 0;
  if (profile.role === "admin" || profile.role === "editor") {
    const galleryResult = await supabase
      .from("gallery_albums")
      .select("id", { count: "exact", head: true });
    assertQuery("gallery albums", galleryResult.error);
    galleryCount = galleryResult.count ?? 0;
  }

  let pendingCount = 0;
  let pendingPosts: Array<{
    id: string;
    title: string;
    author_name: string | null;
    created_at: string;
  }> = [];
  if (["admin", "principal", "teacher"].includes(profile.role)) {
    let pendingQuery = supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending");
    if (profile.role === "teacher") pendingQuery = pendingQuery.eq("author_id", user.id);
    const [countResult, listResult] = await Promise.all([
      pendingQuery,
      (() => {
        let query = supabase
          .from("posts")
          .select("id, title, author_name, created_at")
          .eq("status", "pending")
          .order("created_at", { ascending: false })
          .limit(5);
        if (profile.role === "teacher") query = query.eq("author_id", user.id);
        return query;
      })(),
    ]);
    assertQuery("pending posts", countResult.error ?? listResult.error);
    pendingCount = countResult.count ?? 0;
    pendingPosts = listResult.data ?? [];
  }

  let messageCount = 0;
  let recentMessages: Array<{ id: string; name: string; email: string; created_at: string }> = [];
  if (profile.role === "admin") {
    const [countResult, recentResult] = await Promise.all([
      supabase.from("contact_messages").select("id", { count: "exact", head: true }),
      supabase
        .from("contact_messages")
        .select("id, name, email, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);
    assertQuery("contact messages", countResult.error ?? recentResult.error);
    messageCount = countResult.count ?? 0;
    recentMessages = recentResult.data ?? [];
  }

  const cards = [
    ...(profile.role === "admin" || profile.role === "principal"
      ? [
          {
            title: "Teachers & staff",
            value: staffResult.count ?? 0,
            icon: UsersRound,
            href: "/admin/team",
          },
        ]
      : []),
    ...(profile.role !== "editor"
      ? [
          { title: "Posts", value: postsResult.count ?? 0, icon: BookOpen, href: "/admin/posts" },
          { title: "Pending posts", value: pendingCount, icon: BookOpen, href: "/admin/posts" },
        ]
      : []),
    ...(profile.role === "admin" || profile.role === "principal" || profile.role === "editor"
      ? [{ title: "Notices", value: noticesResult.count ?? 0, icon: Bell, href: "/admin/notices" }]
      : []),
    ...(profile.role === "admin" || profile.role === "editor"
      ? [{ title: "Gallery albums", value: galleryCount, icon: ImageIcon, href: "/admin/gallery" }]
      : []),
    ...(profile.role === "admin"
      ? [{ title: "Enquiries", value: messageCount, icon: Mail, href: "/admin/messages" }]
      : []),
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
            {profile.role} workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-primary">Dashboard</h1>
          <p className="mt-2 text-muted-foreground">Welcome back, {profile.name}.</p>
        </div>
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-semibold hover:bg-muted"
        >
          View website
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <section
        aria-label="Content overview"
        className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {cards.map(({ title, value, icon: Icon, href }) => (
          <Link
            key={title}
            href={href}
            className="rounded-2xl border border-border bg-card p-5 shadow-soft-sm transition-colors hover:border-secondary/50"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              <Icon aria-hidden="true" className="size-5 text-secondary" />
            </div>
            <p className="mt-4 text-3xl font-bold text-primary">{value}</p>
          </Link>
        ))}
      </section>

      {profile.role === "admin" && (
        <section className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-soft-sm sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-primary">Recent enquiries</h2>
            <Link
              href="/admin/messages"
              className="text-sm font-semibold text-secondary hover:underline"
            >
              View all
            </Link>
          </div>
          {recentMessages.length ? (
            <ul className="mt-4 divide-y divide-border">
              {recentMessages.map((message) => (
                <li key={message.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                  <span className="font-semibold">{message.name}</span>
                  <span className="text-muted-foreground">{message.email}</span>
                  <time className="text-muted-foreground">
                    {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
                      new Date(message.created_at),
                    )}
                  </time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">No enquiries yet.</p>
          )}
        </section>
      )}

      {["admin", "principal", "teacher"].includes(profile.role) && (
        <section className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-soft-sm sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-primary">Pending posts</h2>
            <Link
              href="/admin/posts"
              className="text-sm font-semibold text-secondary hover:underline"
            >
              Review posts
            </Link>
          </div>
          {pendingPosts.length ? (
            <ul className="mt-4 divide-y divide-border">
              {pendingPosts.map((post) => (
                <li key={post.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                  <span className="font-semibold">{post.title}</span>
                  <span className="text-muted-foreground">
                    {post.author_name ?? "Unknown author"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">No pending posts.</p>
          )}
        </section>
      )}
    </div>
  );
}
