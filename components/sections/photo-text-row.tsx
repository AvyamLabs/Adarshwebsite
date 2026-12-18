/** Usage: <PhotoTextRow image={image} title={title} text={text} circular /> */

import type { ImageAsset } from "@/types";
import { SlideIn } from "@/components/animations/slide-in";
import { ParallaxImage } from "@/components/animations/parallax-image";

type PhotoTextRowProps = {
  image: ImageAsset;
  title: string;
  text: string;
  reverse?: boolean;
  circular?: boolean;
  imageSize?: "default" | "compact";
};

export function PhotoTextRow({
  image,
  title,
  text,
  reverse = false,
  circular = false,
  imageSize = "default",
}: PhotoTextRowProps) {
  const imageWidth =
    imageSize === "compact"
      ? "max-w-xs lg:w-[min(34%,320px)]"
      : `max-w-xl ${circular ? "lg:w-[min(42%,480px)]" : "lg:w-[48%]"}`;

  return (
    <section
      className={`flex flex-col items-center gap-8 lg:gap-16 ${
        reverse ? "lg:flex-row-reverse" : "lg:flex-row"
      }`}
    >
      <SlideIn from={reverse ? "right" : "left"} className={`w-full shrink-0 ${imageWidth}`}>
        <ParallaxImage
          src={image.src}
          alt={image.alt}
          sizes={imageSize === "compact" ? "320px" : "(min-width: 1024px) 48vw, 100vw"}
          className={`aspect-[4/3] w-full bg-muted shadow-soft-md ${
            circular ? "rounded-full lg:aspect-square" : "rounded-[var(--radius-hero)]"
          }`}
        />
      </SlideIn>
      <SlideIn from={reverse ? "left" : "right"} className="flex-1">
        <h2 className="text-fluid-2xl font-bold tracking-tight text-primary">{title}</h2>
        <p className="mt-5 whitespace-pre-line text-fluid-base leading-relaxed text-muted-foreground">
          {text}
        </p>
      </SlideIn>
    </section>
  );
}
