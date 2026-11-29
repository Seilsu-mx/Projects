/**
 * Global site configuration. Values marked TODO are placeholders that the
 * LAND IT. team must replace before launch — they are intentionally not real.
 */
export const siteConfig = {
  name: "LAND IT.",
  tagline: "Don’t just enter a market. Land your business.",
  description:
    "Launch your Mexican company remotely with one platform for incorporation, banking assistance, and ongoing compliance.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contact: {
    // TODO: replace with the official LAND IT. inbox before launch.
    email: "hello@landit.example",
    // TODO: add registered address once the operating entity is defined.
    location: "Mexico City, Mexico",
  },
  social: {
    // TODO: replace with official profiles.
    linkedin: "#",
    x: "#",
    instagram: "#",
  },
  legalDisclaimer:
    "LAND IT. coordinates corporate services delivered by independent, duly authorized professionals. LAND IT. is not a notary public, public broker (corredor público), bank, law firm, or government authority, and does not provide legal or tax advice.",
} as const;

export type NavItem = { title: string; href: string; description?: string };

export const productNav: NavItem[] = [
  { title: "LAND IT Business", href: "/business", description: "Incorporation, structure, and corporate records." },
  { title: "LAND IT Banking", href: "/banking", description: "Guided business bank account applications." },
  { title: "LAND IT Compliance", href: "/compliance", description: "Tax registration, accounting, and upkeep." },
];

export const mainNav: NavItem[] = [
  { title: "Mexico", href: "/mexico" },
  { title: "How it works", href: "/how-it-works" },
  { title: "Pricing", href: "/pricing" },
  { title: "FAQ", href: "/faq" },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Products",
    items: [
      { title: "Business", href: "/business" },
      { title: "Banking", href: "/banking" },
      { title: "Compliance", href: "/compliance" },
      { title: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Markets",
    items: [
      { title: "Mexico", href: "/mexico" },
      { title: "How it works", href: "/how-it-works" },
      { title: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Company",
    items: [
      { title: "About", href: "/about" },
      { title: "Contact", href: "/contact" },
      { title: "Sign in", href: "/sign-in" },
    ],
  },
  {
    title: "Legal",
    items: [
      { title: "Terms", href: "/legal/terms" },
      { title: "Privacy", href: "/legal/privacy" },
    ],
  },
];
