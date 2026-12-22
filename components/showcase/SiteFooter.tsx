"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { brand } from "@/config/brand";
import { siteConfig } from "@/config/site";
import { isZukoRoute } from "@/lib/zuko-catalog";
import { ZukoAuthFooter } from "./zuko/ZukoAuthFooter";
import { ZukoCheckoutFooter } from "./zuko/ZukoCheckoutFooter";
import { ZukoHomeFooter } from "./zuko/ZukoHomeFooter";

const socialIcons = {
  instagram: Instagram,
  youtube: Youtube,
  linkedin: Linkedin,
  x: Twitter,
} as const;

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/checkout") {
    return <ZukoCheckoutFooter />;
  }
  if (pathname === "/login" || pathname === "/register") {
    return <ZukoAuthFooter />;
  }
  if (isZukoRoute(pathname)) {
    return <ZukoHomeFooter />;
  }
  return <InnerSiteFooter />;
}

function InnerSiteFooter() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [aboutCol, shopCol, helpCol, legalCol] = siteConfig.footerColumns;
  const displayCols = [
    {
      title: "ABOUT US",
      links: [...(aboutCol?.links ?? []), ...(shopCol?.links.slice(2, 4) ?? [])],
    },
    {
      title: "Need Help?",
      links: helpCol?.links ?? [],
    },
    {
      title: "Useful links",
      links: [
        ...(shopCol?.links.slice(0, 2) ?? []),
        ...(legalCol?.links ?? []),
      ],
    },
  ];

  return (
    <footer className={isHome ? "relative z-10 mt-12" : "relative z-10 mt-16 border-t border-zinc-200 bg-white text-[#0E0E10]"}>
      <div
        className={
          isHome
            ? "rounded-t-[36px] border-t border-white/80 bg-white/88 text-[#0E0E10] shadow-[0_-16px_50px_rgba(14,14,16,0.06)] backdrop-blur-2xl backdrop-saturate-150"
            : ""
        }
      >
        <div className="mx-auto max-w-[1640px] px-4 pb-10 pt-16 sm:px-6 lg:px-8 lg:pt-20">
          {/* Top Centered Brand Logo matching reference */}
          <div className="flex justify-center">
            <Link
              href="/"
              aria-label={`${brand.name} Home`}
              className="inline-flex items-center"
            >
              <Image
                src={brand.logo.dark}
                alt={brand.name}
                width={260}
                height={58}
                className="h-12 w-auto sm:h-16"
              />
            </Link>
          </div>

          {/* 4 Columns: About Us, Need Help?, Useful links, Follow us */}
          <div className="mt-14 grid grid-cols-2 gap-10 sm:mt-16 lg:grid-cols-4 lg:gap-12">
            {displayCols.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-bold tracking-wider text-zinc-400">
                  {col.title}
                </h3>
                <ul className="mt-5 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-[32px] items-center text-sm font-medium text-[#0E0E10] transition-opacity hover:opacity-65"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Column 4: Follow us with black rounded-square icons */}
            <div>
              <h3 className="text-xs font-bold tracking-wider text-zinc-400">
                Follow us
              </h3>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {Object.entries(brand.social).map(([platform, url]) => {
                  const Icon =
                    socialIcons[platform as keyof typeof socialIcons] ?? Globe;
                  return (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Follow ${brand.name} on ${platform}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0E0E10] text-white transition-transform hover:-translate-y-0.5 hover:bg-zinc-800"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
              <p className="mt-6 text-xs leading-relaxed text-zinc-500">
                FSSAI: {brand.legal.fssai}
                <br />
                GSTIN: {brand.legal.gstin}
              </p>
            </div>
          </div>

          {/* Bottom Bar: Copyright Left · Locale Pill Center · Legal Links Right */}
          <div className="mt-14 flex flex-col items-center justify-between gap-6 border-t border-zinc-200/80 pt-8 text-center text-xs text-zinc-500 lg:mt-16 lg:flex-row lg:items-center lg:text-left">
            <p>
              © {brand.legal.copyrightYear} {brand.legal.companyName}. All rights reserved.
            </p>

            <span className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-zinc-300 bg-[#FAFAFA] px-5 py-2 text-xs font-semibold text-[#0E0E10]">
              <Globe className="h-3.5 w-3.5" />
              <span>India | English</span>
            </span>

            <div className="flex flex-wrap items-center justify-center gap-5 font-medium text-zinc-600">
              <Link href="/legal/privacy" className="hover:text-[#0E0E10]">
                Privacy Policy
              </Link>
              <Link href="/legal/terms" className="hover:text-[#0E0E10]">
                Terms of Use
              </Link>
              <Link href="/legal/grievance" className="hover:text-[#0E0E10]">
                Grievance Officer
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
