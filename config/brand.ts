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
  name: "ZUKO",
  fullName: "ZUKO Beverages India Pvt. Ltd.",
  isPlaceholder: true,
  tagline: "Feel Good. Sip Happy.",
  shortDescription:
    "Two refreshing fiber drinks—ZUKO Lemon & Ginger and ZUKO Cranberry—crafted in transparent glass bottles with brushed gold caps.",
  hero: {
    eyebrow: "FEEL GOOD. SIP HAPPY.",
    headlinePrefix: "A LITTLE MORE ZING.",
    headlineLine2: "A LOT MORE GOODNESS.",
    headlineAccent: "ZUKO.",
    subcopy:
      "Two refreshing fiber beverages—ZUKO Lemon & Ginger and ZUKO Cranberry—bottled cold in glass with real botanicals.",
    primaryCta: { label: "Explore Our Drinks", href: "/products" },
    secondaryCta: { label: "Why Fiber", href: "/why-fiber" },
  },
  intro: {
    kicker: "OUR STORY",
    heading: "Real botanicals. Added dietary fiber. Crisp glass-bottled craft.",
    statement:
      "At ZUKO, we're upgrading everyday refreshment with vibrant flavour and added dietary fiber.",
    ctaLabel: "Our Story",
    ctaHref: "/about",
  },
  colors: {
    primary: "#292723",
    primaryDark: "#1D1B18",
    secondary: "#F4CE45",
    emerald: "#292723",
    volt: "#F4CE45",
    ink: "#292723",
    inkMuted: "#615E57",
    surface: "#FFF9EF",
    surfaceAlt: "#FFFDF8",
    border: "#CBC6BD",
  },
  logo: {
    light: "/images/zuko/our-drinks/image_1.png",
    dark: "/images/zuko/our-drinks/image_1.png",
    mark: "/images/zuko/our-drinks/image_1.png",
  },
  social: {
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    linkedin: "https://linkedin.com",
    x: "https://x.com",
  },
  contact: {
    email: "hello@zukobeverages.example",
    supportPhone: "+91 80000 00000",
    city: "Mumbai, Maharashtra",
  },
  legal: {
    companyName: "ZUKO Beverages India Pvt. Ltd. (Placeholder Entity)",
    gstin: "27AABCS0000A1Z5 (Pending)",
    fssai: "10026022000000 (Pending)",
    address: "Level 8, One BKC, Bandra Kurla Complex, Mumbai 400051, India",
    copyrightYear: 2026,
  },
} as const;

export type BrandConfig = typeof brand;
