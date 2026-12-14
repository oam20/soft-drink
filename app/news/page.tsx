import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { NewsroomClient } from "@/components/showcase/NewsroomClient";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "Newsroom & Press",
  description: `Latest launches, formulation notes, sustainability milestones, and press releases from ${brand.fullName}.`,
  openGraph: {
    title: `${brand.name} Newsroom & Press`,
    description: `Latest stories and announcements from ${brand.name}.`,
    type: "website",
  },
};

export default function NewsPage() {
  const canonicalUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl },
      { "@type": "ListItem", position: 2, name: "Newsroom", item: `${canonicalUrl}/news` },
    ],
  };

  return (
    <ShowcaseShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <NewsroomClient />
    </ShowcaseShell>
  );
}
