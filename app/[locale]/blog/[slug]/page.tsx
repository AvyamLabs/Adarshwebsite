import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { FadeUp } from "@/components/animations/fade-up";
import { BlogCard } from "@/components/cards/blog-card";
import { AsyncPageBoundary } from "@/components/layout/async-page-boundary";
import { PageBanner } from "@/components/layout/page-banner";
import { PostContent } from "@/components/sections/post-content";
import { PostShareButtons } from "@/components/sections/post-share-buttons";
import { SectionHeading } from "@/components/sections/section-heading";
import { Stagger } from "@/components/animations/stagger";
import { getBlogData, getBlogPost } from "@/lib/data/live";

type PostPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) {
    const t = await getTranslations({ locale, namespace: "postPage.metadata" });
    return { title: t("notFoundTitle") };
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const canonical = siteUrl ? new URL(`/${locale}/blog/${post.slug}`, siteUrl) : undefined;

  return {
    title: `${post.title} | Adarsh School`,
    description: post.excerpt,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.published_at,
      url: canonical?.href,
      images: post.cover_url ? [{ url: post.cover_url, alt: post.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: post.cover_url ? [post.cover_url] : undefined,
    },
  };
}

export default function BlogPostPage({ params }: PostPageProps) {
  return (
    <AsyncPageBoundary>
      <BlogPostContent params={params} />
    </AsyncPageBoundary>
  );
}

async function BlogPostContent({ params }: PostPageProps) {
  const { locale, slug } = await params;
  const [t, blogResult, fullPost] = await Promise.all([
    getTranslations("postPage"),
    getBlogData(),
    getBlogPost(slug),
  ]);
  if (!fullPost) notFound();
  const publishedDate = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(fullPost.published_at));
  const relatedPosts = blogResult.data.posts
    .filter((item) => item.slug !== fullPost.slug)
    .sort(
      (left, right) =>
        Number(right.category_slug === fullPost.category_slug) -
        Number(left.category_slug === fullPost.category_slug),
    )
    .slice(0, 3);

  return (
    <>
      <PageBanner
        title={fullPost.title}
        breadcrumbs={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.blog"), href: "/blog" },
          { label: fullPost.title },
        ]}
      />
      <main>
        <article className="section-shell section-padding">
          <FadeUp className="mx-auto max-w-4xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <span className="rounded-full bg-accent/20 px-3 py-1 font-bold text-primary">
                {fullPost.category}
              </span>
              <time dateTime={fullPost.published_at} className="text-muted-foreground">
                {publishedDate}
              </time>
            </div>

            {fullPost.cover_url && (
              <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] bg-muted shadow-soft-md">
                <Image
                  src={fullPost.cover_url}
                  alt={fullPost.title}
                  fill
                  priority
                  sizes="(min-width: 1024px) 896px, 100vw"
                  className="object-cover"
                />
              </div>
            )}

            <div className="prose-school mx-auto mt-10 max-w-3xl">
              <PostContent content={fullPost.content_json} />
            </div>

            <div className="mx-auto mt-10 flex max-w-3xl items-center gap-4 rounded-2xl border border-border bg-card p-5">
              <span
                aria-hidden="true"
                className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground"
              >
                {fullPost.author.trim().charAt(0).toLocaleUpperCase()}
              </span>
              <div>
                <p className="text-sm text-muted-foreground">{t("authorByline")}</p>
                <h2 className="mt-1 font-bold text-foreground">{fullPost.author}</h2>
              </div>
            </div>

            <div className="mx-auto mt-8 max-w-3xl">
              <PostShareButtons
                title={fullPost.title}
                labels={{
                  title: t("share.title"),
                  facebook: t("share.facebook"),
                  whatsapp: t("share.whatsapp"),
                  x: t("share.x"),
                  copy: t("share.copy"),
                  copied: t("share.copied"),
                  copyFailed: t("share.copyFailed"),
                }}
              />
            </div>
          </FadeUp>
        </article>

        {relatedPosts.length > 0 && (
          <section className="bg-muted/60">
            <div className="section-shell section-padding">
              <SectionHeading
                title={t("related.title")}
                subtitle={t("related.subtitle")}
                align="left"
                fullWidth
              />
              <Stagger className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {relatedPosts.map((relatedPost) => (
                  <BlogCard key={relatedPost.id} post={relatedPost} />
                ))}
              </Stagger>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
