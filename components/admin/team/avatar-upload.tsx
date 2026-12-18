"use client";

import { useId, useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp"];
const maxImageSize = 2 * 1024 * 1024;

export function AvatarUpload({
  value,
  onChange,
  onUploadingChange,
}: {
  value: string;
  onChange: (value: string) => void;
  onUploadingChange: (uploading: boolean) => void;
}) {
  const inputId = useId();
  const [error, setError] = useState("");

  async function uploadAvatar(file: File | undefined) {
    setError("");
    if (!file) return;
    if (!acceptedImageTypes.includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > maxImageSize) {
      setError("Choose an image that is 2 MB or smaller.");
      return;
    }

    onUploadingChange(true);
    try {
      const bitmap = await createImageBitmap(file);
      const side = Math.min(bitmap.width, bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const context = canvas.getContext("2d");
      if (!context) {
        bitmap.close();
        throw new Error("Image processing is unavailable in this browser.");
      }

      context.drawImage(
        bitmap,
        (bitmap.width - side) / 2,
        (bitmap.height - side) / 2,
        side,
        side,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      bitmap.close();

      const compressed = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("Could not compress the image."))),
          "image/webp",
          0.82,
        );
      });
      if (compressed.size > maxImageSize) {
        throw new Error("The cropped image must be 2 MB or smaller.");
      }

      const supabase = createBrowserSupabaseClient();
      const path = `staff/${crypto.randomUUID()}.webp`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, compressed, { contentType: "image/webp", cacheControl: "3600" });
      if (uploadError) throw new Error(uploadError.message);

      onChange(supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "The photo could not be uploaded.",
      );
    } finally {
      onUploadingChange(false);
    }
  }

  return (
    <div className="space-y-3">
      <label htmlFor={inputId} className="block text-sm font-semibold">
        Profile photo
      </label>
      <p className="text-sm text-muted-foreground">
        JPG, PNG, or WebP up to 2 MB. Photos are center-cropped square and compressed before upload.
      </p>
      <input
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          void uploadAvatar(file);
        }}
        className="block max-w-full text-sm file:mr-3 file:min-h-10 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:font-medium"
      />
      {value && (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Staff photo preview"
            className="size-20 rounded-full object-cover"
          />
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
