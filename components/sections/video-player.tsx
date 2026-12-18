/** Usage: <VideoPlayer src={videoUrl} poster={posterUrl} /> */

"use client";

import { useTranslations } from "next-intl";
import { Play, X } from "lucide-react";
import { Dialog } from "radix-ui";
import Image from "next/image";
import { useState } from "react";

type VideoPlayerProps = {
  src: string;
  poster: string;
};

export function VideoPlayer({ src, poster }: VideoPlayerProps) {
  const t = useTranslations("componentUI.video");
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label={t("play")}
          className="group relative block aspect-video w-full overflow-hidden rounded-[var(--radius-hero)] bg-primary shadow-soft-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Image
            src={poster}
            alt=""
            fill
            sizes="(min-width: 1024px) 80vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute inset-0 grid place-items-center bg-primary/20 transition-colors group-hover:bg-primary/35">
            <span className="grid size-16 place-items-center rounded-full bg-accent text-primary shadow-soft-md">
              <Play aria-hidden="true" fill="currentColor" className="ml-1 size-6" />
            </span>
          </span>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(92vw,1000px)] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-card)] bg-background p-3 shadow-soft-lg focus:outline-none sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-4">
            <Dialog.Title className="font-semibold text-foreground">
              {t("dialogTitle")}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={t("close")}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </Dialog.Close>
          </div>
          <video
            src={src}
            poster={poster}
            controls
            autoPlay
            playsInline
            className="aspect-video w-full rounded-lg bg-black"
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
