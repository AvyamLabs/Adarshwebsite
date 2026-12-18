"use client";

import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Menu, Moon, School, Sun, X } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { siteConfig } from "@/data/site";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const focusStyle =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
const subscribeToMount = () => () => {};
const getMountedSnapshot = () => true;
const getServerSnapshot = () => false;

export function Navbar() {
  const t = useTranslations("layout");
  const pathname = usePathname();
  const locale = useLocale();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const themeMounted = useSyncExternalStore(
    subscribeToMount,
    getMountedSnapshot,
    getServerSnapshot,
  );
  const [isSolid, setIsSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isDark = themeMounted && resolvedTheme === "dark";
  const solidHeader = pathname !== "/" || isSolid;

  useLayoutEffect(() => {
    const updateHeader = () => {
      const hero = document.querySelector<HTMLElement>("[data-hero], .hero-section");
      if (!hero) {
        setIsSolid(true);
        return;
      }

      const bounds = hero.getBoundingClientRect();
      setIsSolid(bounds.top >= 0 || bounds.bottom <= 0);
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("resize", updateHeader);
    const observer = new MutationObserver(updateHeader);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.removeEventListener("scroll", updateHeader);
      window.removeEventListener("resize", updateHeader);
      observer.disconnect();
    };
  }, [pathname]);

  const changeLocale = (nextLocale: string) => {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
    setMenuOpen(false);
  };

  const navItems = () =>
    siteConfig.navigation.map((item) => {
      const isActive =
        item.href === "/"
          ? pathname === "/"
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

      return (
        <Link
          key={item.key}
          href={item.href}
          onClick={() => setMenuOpen(false)}
          aria-current={isActive ? "page" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium transition-colors ${focusStyle} ${
            isActive
              ? solidHeader
                ? "font-bold text-primary"
                : "font-bold text-white"
              : solidHeader
                ? "text-foreground hover:text-secondary"
                : "text-white/90 hover:text-white"
          }`}
        >
          {t(`navigation.${item.key}`)}
        </Link>
      );
    });

  const controls = (selectId: string) => (
    <>
      <label className="sr-only" htmlFor={selectId}>
        {t("languageLabel")}
      </label>
      <select
        id={selectId}
        value={locale}
        onChange={(event) => changeLocale(event.target.value)}
        className={`min-h-11 cursor-pointer rounded-full border border-current/20 bg-transparent px-3 text-sm font-semibold ${focusStyle}`}
      >
        {siteConfig.locales.map((item) => (
          <option key={item.code} value={item.code} className="bg-background text-foreground">
            {item.label}
          </option>
        ))}
      </select>
      <Button
        type="button"
        variant="ghost"
        size="icon-lg"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={t(isDark ? "theme.switchToLight" : "theme.switchToDark")}
        aria-pressed={isDark}
        className={`min-h-11 min-w-11 rounded-full ${focusStyle} ${
          solidHeader ? "text-foreground" : "text-white hover:bg-white/10 hover:text-white"
        }`}
      >
        {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      </Button>
    </>
  );

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${
        solidHeader
          ? "border-border bg-background/95 text-foreground shadow-soft-sm backdrop-blur-md"
          : "border-transparent bg-transparent text-white"
      }`}
    >
      <div className="section-shell flex h-20 items-center justify-between gap-4">
        <Link
          href="/"
          aria-label={siteConfig.name}
          className={`flex min-h-11 shrink-0 items-center gap-2 rounded-xl ${focusStyle}`}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-accent text-primary">
            <School aria-hidden="true" className="size-5" />
          </span>
          <span className="hidden text-base font-bold tracking-tight sm:inline">
            {siteConfig.name}
          </span>
          <span className="text-base font-bold tracking-tight sm:hidden">
            {siteConfig.initials}
          </span>
        </Link>

        <nav aria-label={t("primaryNavigation")} className="hidden items-center xl:flex">
          {navItems()}
        </nav>

        <div className="hidden items-center gap-1 xl:flex">{controls("desktop-locale")}</div>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              aria-label={t("menu.open")}
              className={`min-h-11 min-w-11 rounded-full xl:hidden ${focusStyle} ${
                solidHeader ? "text-foreground" : "text-white hover:bg-white/10 hover:text-white"
              }`}
            >
              <Menu aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" showCloseButton={false} className="gap-0 p-0">
            <div className="flex items-center justify-between border-b border-border p-5">
              <SheetTitle className="flex items-center gap-2 text-base font-bold">
                <School aria-hidden="true" className="size-5 text-secondary" />
                {siteConfig.name}
              </SheetTitle>
              <SheetClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-lg"
                  aria-label={t("menu.close")}
                  className={`min-h-11 min-w-11 rounded-full ${focusStyle}`}
                >
                  <X aria-hidden="true" />
                </Button>
              </SheetClose>
            </div>
            <nav aria-label={t("primaryNavigation")} className="flex flex-col gap-1 p-4">
              {navItems()}
            </nav>
            <div className="mt-auto flex items-center justify-between border-t border-border p-5">
              {controls("mobile-locale")}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
