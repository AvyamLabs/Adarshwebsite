export const siteConfig = {
  name: "Adarsh School",
  initials: "AS",
  navigation: [
    { key: "home", href: "/" },
    { key: "about", href: "/about" },
    { key: "teachers", href: "/teachers" },
    { key: "classes", href: "/classes" },
    { key: "blog", href: "/blog" },
    { key: "notices", href: "/notices" },
    { key: "gallery", href: "/gallery" },
    { key: "contact", href: "/contact" },
  ],
  locales: [
    { code: "en", label: "EN" },
    { code: "gu", label: "ગુજ" },
    { code: "hi", label: "हिं" },
  ],
  contact: {
    address: "",
    phone: "",
    email: "",
    whatsappPhone: "",
    boardAffiliationNumber: "",
  },
  socials: [
    { key: "facebook", href: "" },
    { key: "instagram", href: "" },
    { key: "youtube", href: "" },
  ],
} as const;
