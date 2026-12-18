"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Send } from "lucide-react";
import { contactSchema, type ContactFormValues } from "@/lib/validations/contact";

type FormStatus = {
  kind: "success" | "error";
  text: string;
};

const errorKeyByStatus: Record<number, string> = {
  400: "invalidInput",
  413: "invalidInput",
  429: "rateLimited",
  502: "storageFailed",
  503: "databaseNotConfigured",
};

export function ContactForm() {
  const t = useTranslations("contactPage.form");
  const [status, setStatus] = useState<FormStatus | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", phone: "", email: "", message: "", website: "" },
  });

  const submit = async (values: ContactFormValues) => {
    setStatus(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const errorKey = errorKeyByStatus[response.status] ?? "unexpected";
        setStatus({ kind: "error", text: t(`status.${errorKey}`) });
        return;
      }

      const result: unknown = await response.json();
      const emailNotificationPending =
        typeof result === "object" &&
        result !== null &&
        "emailNotified" in result &&
        result.emailNotified === false;
      reset();
      setStatus({
        kind: "success",
        text: t(emailNotificationPending ? "status.emailNotificationPending" : "status.success"),
      });
    } catch {
      setStatus({ kind: "error", text: t("status.unexpected") });
    }
  };

  const fieldClassName =
    "mt-2 min-h-12 w-full rounded-xl border border-input bg-background px-4 py-3 text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit)}
      className="rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-soft-sm sm:p-7"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="font-semibold text-foreground">
            {t("name")}
          </label>
          <input
            id="contact-name"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className={fieldClassName}
            {...register("name")}
          />
          {errors.name && (
            <p id="contact-name-error" className="mt-1 text-sm text-destructive">
              {t("validation.name")}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-phone" className="font-semibold text-foreground">
            {t("phone")}
          </label>
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "contact-phone-error" : undefined}
            className={fieldClassName}
            {...register("phone")}
          />
          {errors.phone && (
            <p id="contact-phone-error" className="mt-1 text-sm text-destructive">
              {t("validation.phone")}
            </p>
          )}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-email" className="font-semibold text-foreground">
            {t("email")}
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className={fieldClassName}
            {...register("email")}
          />
          {errors.email && (
            <p id="contact-email-error" className="mt-1 text-sm text-destructive">
              {t("validation.email")}
            </p>
          )}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="font-semibold text-foreground">
            {t("message")}
          </label>
          <textarea
            id="contact-message"
            rows={5}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            className={`${fieldClassName} min-h-36 resize-y`}
            {...register("message")}
          />
          {errors.message && (
            <p id="contact-message-error" className="mt-1 text-sm text-destructive">
              {t("validation.message")}
            </p>
          )}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
      >
        <label htmlFor="contact-website">{t("honeypotLabel")}</label>
        <input id="contact-website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground shadow-soft-sm transition-colors hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Send aria-hidden="true" className="size-4" />
        {isSubmitting ? t("sending") : t("submit")}
      </button>

      {status && (
        <p
          role={status.kind === "error" ? "alert" : "status"}
          className={`mt-4 rounded-lg p-3 text-sm ${
            status.kind === "error"
              ? "bg-destructive/10 text-destructive"
              : "bg-secondary/10 text-foreground"
          }`}
        >
          {status.text}
        </p>
      )}
    </form>
  );
}
