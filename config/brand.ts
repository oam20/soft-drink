/**
 * SINGLE-SOURCE BRAND CONFIGURATION (ADR-0010)
 *
 * Replace the values in this file and the assets in `/public/brand/`
 * (or set NEXT_PUBLIC_ASSET_BASE_URL to your Supabase Storage CDN bucket URL)
 * to rebrand the entire platform in one swap.
 */

const ASSET_BASE_URL = (
  process.env.NEXT_PUBLIC_ASSET_BASE_URL ||
  "https://ntezwobrqzxivwyrufof.supabase.co/storage/v1/object/public/brand"
).replace(/\/+$/, "");

const PRODUCTS_ASSET_BASE_URL = (
  process.env.NEXT_PUBLIC_PRODUCT_ASSET_BASE_URL ||
  "https://ntezwobrqzxivwyrufof.supabase.co/storage/v1/object/public/products"
).replace(/\/+$/, "");

export function brandAsset(file: string): string {
  const cleanFile = file.replace(/^\/+/, "");
  return `${ASSET_BASE_URL}/${cleanFile}`;
}

export function slugifyProductName(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "product"
  );
}

export function productAsset(file: string): string {
  const cleanFile = file.replace(/^\/+/, "");
  return `${PRODUCTS_ASSET_BASE_URL}/${cleanFile}`;
}

export const brand = {
  name: "SOLARA",
  fullName: "Solara Beverages India Pvt. Ltd.",
  isPlaceholder: true,
  tagline: "Refreshment, Crafted for Modern India.",
  shortDescription:
    "Bold botanical fizz and sun-ripened Indian citrus—sparkling craft soft drinks made for everyday moments.",
  hero: {
    eyebrow: "INDIA LAUNCH COLLECTION · 2026",
    headlinePrefix: "REFRESH THE",
    headlineLine2: "EVERYDAY",
    headlineAccent: "Moment.",
    subcopy:
      "Two signature craft sparkling beverages—zesty Nagpur Mandarin & Yuzu and Spiced Botanical Cola—bottled cold with real botanicals.",
    primaryCta: { label: "Explore the Drinks", href: "#products" },
    secondaryCta: { label: "Our Story", href: "#story" },
  },
  intro: {
    kicker: "OUR PURPOSE",
    heading: "Real botanicals. Zero shortcuts. Crisp Indian craft.",
    statement:
      "At Solara, we're refreshing what it means to craft everyday drinks: one sip, story and moment at a time.",
    ctaLabel: "Discover Our Company",
    ctaHref: "/about",
  },
  colors: {
    primary: "#E61E2A",
    primaryDark: "#B9131E",
    secondary: "#FF6B1A",
    emerald: "#073F2A",
    volt: "#C7F059",
    ink: "#0E0E10",
    inkMuted: "#52525B",
    surface: "#FFFFFF",
    surfaceAlt: "#F5F3EE",
    border: "#E4E2DC",
  },
  logo: {
    light: brandAsset("logo-light.svg"),
    dark: brandAsset("logo-dark.svg"),
    mark: brandAsset("mark.svg"),
  },
  social: {
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    linkedin: "https://linkedin.com",
    x: "https://x.com",
  },
  contact: {
    email: "hello@solara-beverages.example",
    supportPhone: "+91 80000 00000",
    city: "Mumbai, Maharashtra",
  },
  legal: {
    companyName: "Solara Beverages India Pvt. Ltd. (Placeholder Entity)",
    gstin: "27AABCS0000A1Z5 (Pending)",
    fssai: "10026022000000 (Pending)",
    address: "Level 8, One BKC, Bandra Kurla Complex, Mumbai 400051, India",
    copyrightYear: 2026,
  },
} as const;

export type BrandConfig = typeof brand;
