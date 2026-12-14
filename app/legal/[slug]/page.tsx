import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shield } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { brand } from "@/config/brand";
import { legalDocuments } from "@/config/phase2-data";

export function generateStaticParams() {
  return Object.keys(legalDocuments).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = legalDocuments[slug];
  if (!doc) return { title: "Policy Not Found" };

  return {
    title: doc.title,
    description: doc.summary,
    openGraph: {
      title: `${doc.title} — ${brand.name}`,
      description: doc.summary,
      type: "article",
    },
  };
}

export default async function LegalDocumentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = legalDocuments[slug];
  if (!doc) notFound();

  const allDocs = Object.values(legalDocuments);
  const canonicalUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl },
      { "@type": "ListItem", position: 2, name: doc.title, item: `${canonicalUrl}/legal/${doc.slug}` },
    ],
  };

  return (
    <ShowcaseShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-[1040px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        {/* Legal Nav Pills */}
        <nav aria-label="Legal and compliance policies" className="flex flex-wrap gap-2">
          {allDocs.map((item) => {
            const active = item.slug === doc.slug;
            return (
              <Link
                key={item.slug}
                href={`/legal/${item.slug}`}
                className={`inline-flex min-h-[44px] items-center rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition-all ${
                  active
                    ? "bg-[#0E0E10] text-white"
                    : "border border-white/65 bg-white/60 text-[#0E0E10] backdrop-blur-xl hover:bg-white/85"
                }`}
              >
                {item.title.split(" (")[0]}
              </Link>
            );
          })}
        </nav>

        <article className="mt-6 rounded-[32px] border border-white/65 bg-white/65 p-6 shadow-sm backdrop-blur-2xl sm:p-10 lg:p-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0E0E10]/15 bg-white/80 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]">
            <Shield className="h-3.5 w-3.5" />
            LEGAL &amp; INDIA COMPLIANCE
          </span>

          <h1 className="mt-5 text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0E0E10]">
            {doc.title}
          </h1>
          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#0E0E10]/65">
            Effective Date: {doc.effectiveDate}
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#0E0E10]/80 sm:text-lg">
            {doc.summary}
          </p>

          <div className="mt-8 space-y-8 border-t border-[#0E0E10]/10 pt-8">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-bold tracking-tight text-[#0E0E10]">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#0E0E10]/80 sm:text-base">
                  {section.body.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-[#0E0E10]/10 bg-white/75 p-5 text-xs leading-relaxed text-[#0E0E10]/75">
            <strong className="font-bold text-[#0E0E10]">{brand.legal.companyName}</strong> ·{" "}
            {brand.legal.address} · FSSAI Lic. No. {brand.legal.fssai} · GSTIN:{" "}
            {brand.legal.gstin}
          </div>
        </article>
      </div>
    </ShowcaseShell>
  );
}
