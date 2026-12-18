"use client";

import { useState } from "react";
import { Copy, Share2 } from "lucide-react";

type PostShareButtonsProps = {
  title: string;
  labels: {
    title: string;
    facebook: string;
    whatsapp: string;
    x: string;
    copy: string;
    copied: string;
    copyFailed: string;
  };
};

export function PostShareButtons({ title, labels }: PostShareButtonsProps) {
  const [status, setStatus] = useState("");

  const share = (network: "facebook" | "whatsapp" | "x") => {
    const pageUrl = window.location.href;
    const encodedUrl = encodeURIComponent(pageUrl);
    const encodedTitle = encodeURIComponent(title);
    const shareUrl = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      whatsapp: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      x: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    }[network];
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  const copyLink = async () => {
    setStatus("");
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus(labels.copied);
    } catch (error) {
      console.error("[blog] Could not copy the post link.", error);
      setStatus(labels.copyFailed);
    }
  };

  return (
    <section aria-labelledby="post-share-heading" className="border-t border-border pt-6">
      <h2 id="post-share-heading" className="flex items-center gap-2 font-bold text-foreground">
        <Share2 aria-hidden="true" className="size-5 text-secondary" />
        {labels.title}
      </h2>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => share("facebook")}
          className="min-h-11 rounded-full border border-border px-4 font-semibold text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {labels.facebook}
        </button>
        <button
          type="button"
          onClick={() => share("whatsapp")}
          className="min-h-11 rounded-full border border-border px-4 font-semibold text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {labels.whatsapp}
        </button>
        <button
          type="button"
          onClick={() => share("x")}
          className="min-h-11 rounded-full border border-border px-4 font-semibold text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {labels.x}
        </button>
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 font-semibold text-accent-foreground hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Copy aria-hidden="true" className="size-4" />
          {labels.copy}
        </button>
      </div>
      {status && (
        <p className="mt-3 text-sm text-muted-foreground" role="status">
          {status}
        </p>
      )}
    </section>
  );
}
