/**
 * Global site configuration. Values marked TODO are placeholders that the
 * LAND IT. team must replace before launch — they are intentionally not real.
 */
// Absolute base URL for links in emails and metadata. On Vercel, fall back to the
// project's production domain (or this deployment's URL) until a custom domain
// is set in NEXT_PUBLIC_SITE_URL.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

export const siteConfig = {
  name: "LAND IT.",
  /** Production domain. Markets live under a prefix: landit.global/mx (ADR-014). */
  domain: "landit.global",
  tagline: "Don’t just enter a market. Land your business.",
  description:
    "Launch your Mexican company remotely with one platform for incorporation, banking assistance, and ongoing compliance.",
  url: siteUrl,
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
