/** Usage: <BlogCard post={post} /> */

import Image from "next/image";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Post } from "@/types";

type BlogCardProps = {
  post: Post;
};

export function BlogCard({ post }: BlogCardProps) {
  const locale = useLocale();
  const publishedDate = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(post.published_at));

  return (
    <article className="group overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-soft-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-soft-md">
      <Link
        href={`/blog/${post.slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
          {post.cover_url ? (
            <Image
              src={post.cover_url}
              alt={post.title}
              fill
              sizes="(min-width: 768px) 33vw, 100vw"
              className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
            />
          ) : null}
        </div>
        <div className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-secondary">{post.category}</span>
            <time dateTime={post.published_at} className="text-muted-foreground">
              {publishedDate}
            </time>
          </div>
          <h3 className="mt-3 text-lg font-bold text-card-foreground">{post.title}</h3>
          <p className="mt-2 leading-relaxed text-muted-foreground">{post.excerpt}</p>
          <p className="mt-4 text-sm font-medium text-muted-foreground">{post.author}</p>
        </div>
      </Link>
    </article>
  );
}
