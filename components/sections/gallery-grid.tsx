/** Usage: <GalleryGrid images={galleryImages} /> */

"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { X } from "lucide-react";
import type { ImageAsset } from "@/types";

type GalleryGridProps = {
  images: ImageAsset[];
};

export function GalleryGrid({ images }: GalleryGridProps) {
  const t = useTranslations("componentUI.gallery");
  const [selectedImage, setSelectedImage] = useState<ImageAsset | null>(null);

  return (
    <>
      <section
        aria-label={t("regionLabel")}
        className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:gap-5"
      >
        {images.map((image, index) => (
          <button
            key={`${image.src}-${index}`}
            type="button"
            onClick={() => setSelectedImage(image)}
            aria-label={t("openImage", { number: index + 1, description: image.alt })}
            className="group relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-muted shadow-soft-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        ))}
      </section>

      <Dialog.Root
        open={selectedImage !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedImage(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(92vw,1100px)] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-card)] bg-background p-3 shadow-soft-lg focus:outline-none sm:p-5">
            {selectedImage && (
              <>
                <div className="mb-3 flex items-center justify-between gap-4">
                  <Dialog.Title className="text-sm font-semibold text-foreground">
                    {selectedImage.alt}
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
                <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={selectedImage.src}
                    alt={selectedImage.alt}
                    fill
                    sizes="92vw"
                    className="object-contain"
                  />
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
