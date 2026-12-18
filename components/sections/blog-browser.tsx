"use client";

import { useMemo, useState } from "react";
import { BlogCard } from "@/components/cards/blog-card";
import { FeaturedBlogPost } from "@/components/sections/featured-blog-post";
import { Stagger } from "@/components/animations/stagger";
import { CategoryChips } from "@/components/ui/category-chips";
import { SearchInput } from "@/components/ui/search-input";
import type { BlogCategory, BlogPostSummary } from "@/lib/data/live";

type BlogBrowserProps = {
  posts: BlogPostSummary[];
  categories: BlogCategory[];
  locale: string;
  labels: {
    all: string;
    featured: string;
    readMore: string;
    categoryLabel: string;
    searchLabel: string;
    searchPlaceholder: string;
    noResults: string;
    noPosts: string;
    previous: string;
    next: string;
    paginationLabel: string;
    page: string;
  };
};

const pageSize = 6;

export function BlogBrowser({ posts, categories, locale, labels }: BlogBrowserProps) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const categoryOptions = useMemo(
    () => [
      { id: "all", label: labels.all },
      ...categories.map(({ slug, name }) => ({ id: slug, label: name })),
    ],
    [categories, labels.all],
  );
  const filteredPosts = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase();
    return posts.filter((post) => {
      const matchesCategory = category === "all" || post.category_slug === category;
      const searchText =
        `${post.title} ${post.excerpt} ${post.category} ${post.author}`.toLocaleLowerCase();
      return matchesCategory && searchText.includes(searchTerm);
    });
  }, [category, posts, query]);
  const isFiltering = category !== "all" || Boolean(query.trim());
  const featuredPost = isFiltering ? undefined : posts[0];
  const listedPosts = featuredPost
    ? filteredPosts.filter((post) => post.id !== featuredPost.id)
    : filteredPosts;
  const pageCount = Math.max(1, Math.ceil(listedPosts.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visiblePosts = listedPosts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div>
      {featuredPost && (
        <div className="mb-14">
          <FeaturedBlogPost
            post={featuredPost}
            locale={locale}
            label={labels.featured}
            readMoreLabel={labels.readMore}
          />
        </div>
      )}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <CategoryChips
          categories={categoryOptions}
          value={category}
          onChange={(value) => {
            setCategory(value);
            setPage(1);
          }}
          ariaLabel={labels.categoryLabel}
        />
        <SearchInput
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
          label={labels.searchLabel}
          placeholder={labels.searchPlaceholder}
        />
      </div>

      {visiblePosts.length > 0 ? (
        <Stagger className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visiblePosts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </Stagger>
      ) : !featuredPost ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">
          {posts.length === 0
            ? labels.noPosts
            : filteredPosts.length === 0
              ? labels.noResults
              : null}
        </p>
      ) : null}

      {pageCount > 1 && (
        <nav
          aria-label={labels.paginationLabel}
          className="mt-10 flex items-center justify-center gap-4"
        >
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
            className="min-h-11 rounded-full border border-border px-5 font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            {labels.previous}
          </button>
          <span aria-live="polite" className="text-sm text-muted-foreground">
            {labels.page
              .replace("{current}", String(currentPage))
              .replace("{total}", String(pageCount))}
          </span>
          <button
            type="button"
            disabled={currentPage === pageCount}
            onClick={() => setPage(currentPage + 1)}
            className="min-h-11 rounded-full border border-border px-5 font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            {labels.next}
          </button>
        </nav>
      )}
    </div>
  );
}
