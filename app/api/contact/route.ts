import { contactSchema } from "@/lib/validations/contact";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 5;
const MAX_BODY_BYTES = 10_000;

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const rateLimitStore = new Map<string, RateLimitEntry>();

function jsonError(error: string, status: number, headers?: HeadersInit) {
  return Response.json(
    { error },
    {
      status,
      headers: { "Cache-Control": "no-store", ...Object.fromEntries(new Headers(headers)) },
    },
  );
}

function takeRateLimit(ip: string) {
  const now = Date.now();
  const current = rateLimitStore.get(ip);

  if (!current || current.resetAt <= now) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    if (rateLimitStore.size > 1000) {
      for (const [key, entry] of rateLimitStore) {
        if (entry.resetAt <= now) rateLimitStore.delete(key);
      }
    }
    return { allowed: true, retryAfter: 0 };
  }

  if (current.count >= MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfter: 0 };
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) return jsonError("invalid_input", 413);

  const forwardedIps = request.headers
    .get("x-forwarded-for")
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const ip =
    request.headers.get("x-real-ip")?.trim() ||
    forwardedIps?.[forwardedIps.length - 1] ||
    "unknown";
  const limit = takeRateLimit(ip);
  if (!limit.allowed) {
    return jsonError("rate_limited", 429, { "Retry-After": String(limit.retryAfter) });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("invalid_input", 400);
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) return jsonError("invalid_input", 400);
  if (parsed.data.website?.trim()) return jsonError("invalid_input", 400);

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  ) {
    return jsonError("database_not_configured", 503);
  }

  const { name, phone, email, message } = parsed.data;
  const supabase = createAdminSupabaseClient();
  let storageError: { code?: string } | null = null;
  try {
    const result = await supabase.from("contact_messages").insert({ name, phone, email, message });
    storageError = result.error;
  } catch {
    console.error("Contact enquiry could not be stored.");
    return jsonError("storage_failed", 502);
  }
  if (storageError) {
    console.error(`Contact enquiry storage failed with code ${storageError.code ?? "unknown"}.`);
    return jsonError("storage_failed", 502);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !from || !to) {
    console.error("Contact enquiry was stored, but email notification is not configured.");
    return Response.json(
      { ok: true, emailNotified: false },
      { status: 202, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: "New school enquiry",
        text: `Name: ${name}\nPhone: ${phone}\nEmail: ${email}\n\nMessage:\n${message}`,
      }),
    });

    if (!emailResponse.ok) {
      console.error(`Contact enquiry notification failed with status ${emailResponse.status}.`);
      return Response.json(
        { ok: true, emailNotified: false },
        { status: 202, headers: { "Cache-Control": "no-store" } },
      );
    }
  } catch {
    console.error("Contact enquiry notification request failed.");
    return Response.json(
      { ok: true, emailNotified: false },
      { status: 202, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json(
    { ok: true, emailNotified: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
