import { z } from "zod";

/** Returns true when `value` parses as an http or https URL. */
export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/** Returns a trimmed http/https URL or undefined for unsafe or invalid values. */
export function safeHttpUrl(value?: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed && isSafeHttpUrl(trimmed) ? trimmed : undefined;
}

export const httpUrlSchema = z
  .string()
  .trim()
  .url()
  .max(2000)
  .refine(isSafeHttpUrl, "Only http and https URLs are allowed.");

export const optionalHttpUrlSchema = z.union([z.literal(""), httpUrlSchema]);
