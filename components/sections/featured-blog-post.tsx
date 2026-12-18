"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { FadeUp } from "@/components/animations/fade-up";
import type { BlogPostSummary } from "@/lib/data/live";

type FeaturedBlogPostProps = {
  post: BlogPostSummary;
  locale: string;
  label: string;
  readMoreLabel: string;
};

export function FeaturedBlogPost({ post, locale, label, readMoreLabel }: FeaturedBlogPostProps) {
  const publishedDate = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(post.published_at));

  return (
    <FadeUp>
      <article className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-soft-md">
        <div className="grid lg:grid-cols-2">
          <Link
            href={`/blog/${post.slug}`}
            aria-label={post.title}
            className="relative block aspect-[16/10] overflow-hidden bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:aspect-auto lg:min-h-[25rem]"
          >
            {post.cover_url ? (
              <Image
                src={post.cover_url}
                alt={post.title}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:hover:scale-105"
                priority
              />
            ) : null}
          </Link>
          <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              <span className="rounded-full bg-accent/20 px-3 py-1 font-bold text-primary">
                {label}
              </span>
              <span className="font-semibold text-secondary">{post.category}</span>
              <time dateTime={post.published_at} className="text-muted-foreground">
                {publishedDate}
              </time>
            </div>
            <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-primary sm:text-4xl">
              {post.title}
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">{post.excerpt}</p>
            <p className="mt-4 text-sm font-medium text-muted-foreground">{post.author}</p>
            <Link
              href={`/blog/${post.slug}`}
              className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {readMoreLabel}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </article>
    </FadeUp>
  );
}
