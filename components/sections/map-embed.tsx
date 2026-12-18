import { MapPin } from "lucide-react";

type MapEmbedProps = {
  src?: string;
  title: string;
  unavailableMessage: string;
};

export function MapEmbed({ src, title, unavailableMessage }: MapEmbedProps) {
  return src ? (
    <iframe
      title={title}
      src={src}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className="aspect-video w-full rounded-[var(--radius-card)] border border-border bg-muted shadow-soft-sm"
      allowFullScreen
    />
  ) : (
    <div
      role="img"
      aria-label={unavailableMessage}
      className="grid aspect-video place-items-center rounded-[var(--radius-card)] border border-border bg-muted p-6 text-center shadow-soft-sm"
    >
      <div>
        <MapPin aria-hidden="true" className="mx-auto size-9 text-secondary" />
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {unavailableMessage}
        </p>
      </div>
    </div>
  );
}
