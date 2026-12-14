import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { brand, brandAsset } from "@/config/brand";
import "@/styles/globals.css";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${brand.name} — ${brand.tagline}`,
    template: `%s · ${brand.name}`,
  },
  description: brand.shortDescription,
  openGraph: {
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.shortDescription,
    type: "website",
    locale: "en_IN",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: brand.colors.primary,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const cssVars = {
    "--brand-primary": brand.colors.primary,
    "--brand-primary-dark": brand.colors.primaryDark,
    "--brand-secondary": brand.colors.secondary,
    "--brand-emerald": brand.colors.emerald,
    "--brand-volt": brand.colors.volt,
    "--brand-cream": brand.colors.surfaceAlt,
    "--brand-ink": brand.colors.ink,
    "--brand-ink-muted": brand.colors.inkMuted,
    "--brand-surface": brand.colors.surface,
    "--brand-surface-alt": brand.colors.surfaceAlt,
    "--brand-border": brand.colors.border,
  } as CSSProperties;

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.legal.companyName,
    alternateName: brand.name,
    url: siteUrl,
    logo: brandAsset("brand-mark.svg"),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: brand.contact.email,
      telephone: brand.contact.supportPhone,
      areaServed: "IN",
      availableLanguage: ["en"],
    },
    sameAs: [brand.social.instagram, brand.social.linkedin, brand.social.youtube],
  };

  return (
    <html lang="en" style={cssVars}>
      <body className="min-h-screen bg-transparent text-[var(--brand-ink)] antialiased selection:bg-[var(--brand-primary)] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-black focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
