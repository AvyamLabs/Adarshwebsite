import { Suspense } from "react";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { DocumentLanguage } from "@/components/providers/document-language";
import { Footer } from "@/components/layout/footer";
import { FloatingActions } from "@/components/layout/floating-actions";
import { Navbar } from "@/components/layout/navbar";
import { PageTransition } from "@/components/animations/page-transition";
import { siteConfig } from "@/data/site";
import { getContactSetting, getSiteSettings, getSocialLinks } from "@/lib/data/live";
import { routing } from "@/i18n/routing";

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default function LocaleLayout({ children, params }: LocaleLayoutProps) {
  return (
    <ThemeProvider>
      <Suspense fallback={<LocaleLayoutFallback />}>
        <LocalizedLayout params={params}>{children}</LocalizedLayout>
      </Suspense>
    </ThemeProvider>
  );
}

async function LocalizedLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <div lang={locale} className="min-h-screen">
        <DocumentLanguage />
        <Navbar />
        <PageTransition>{children}</PageTransition>
        <Suspense fallback={<FooterFallback />}>
          <LocalizedFooter />
        </Suspense>
        <FloatingActions />
      </div>
    </NextIntlClientProvider>
  );
}

async function LocalizedFooter() {
  const { data: settings } = await getSiteSettings();
  const contact = {
    address: getContactSetting(settings, "address") ?? siteConfig.contact.address,
    phone: getContactSetting(settings, "phone") ?? siteConfig.contact.phone,
    email: getContactSetting(settings, "email") ?? siteConfig.contact.email,
    boardAffiliationNumber: siteConfig.contact.boardAffiliationNumber,
  };
  const socials = getSocialLinks(settings, siteConfig.socials);

  return <Footer contact={contact} socials={socials} />;
}

function FooterFallback() {
  return <div aria-hidden="true" className="h-56 border-t border-border bg-card" />;
}

function LocaleLayoutFallback() {
  return (
    <div aria-hidden="true" className="flex min-h-screen flex-col">
      <div className="h-20 border-b border-border bg-background" />
      <div className="min-h-[60vh] flex-1 bg-background" />
      <div className="h-56 bg-card" />
    </div>
  );
}
