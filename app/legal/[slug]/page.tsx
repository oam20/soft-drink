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
  if (!doc) {
    notFound();
  }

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

      <div className="bg-[#FFF9EF] py-12 font-zuko-body text-[#292723] lg:py-[72px]">
        <div className="mx-auto max-w-5xl px-5 lg:px-16">
          {/* Legal Nav Pills */}
          <nav aria-label="Legal and compliance policies" className="flex flex-wrap gap-2">
            {allDocs.map((item) => {
              const active = item.slug === doc.slug;
              return (
                <Link
                  key={item.slug}
                  href={`/legal/${item.slug}`}
                  className={`inline-flex min-h-[44px] items-center rounded-full px-5 py-2 font-zuko-display text-[12px] font-bold uppercase tracking-[0.8px] transition-colors ${
                    active
                      ? "bg-[#292723] text-white"
                      : "border border-[#CBC6BD] bg-[#FFFDF8] text-[#292723] hover:bg-[#F4CE45]"
                  }`}
                >
                  {item.title.split(" (")[0]}
                </Link>
              );
            })}
          </nav>

          <article className="mt-6 rounded-[32px] border border-[#CBC6BD]/50 bg-[#FFFDF8] p-6 sm:p-10 lg:p-12">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F4CE45] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase tracking-[0.8px] text-[#292723]">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              LEGAL &amp; INDIA COMPLIANCE
            </span>

            <h1 className="mt-5 font-zuko-display text-[28px] font-extrabold leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
              {doc.title}
            </h1>
            <p className="mt-2 font-zuko-display text-xs font-bold uppercase tracking-wider text-[#615E57]">
              Effective Date: {doc.effectiveDate}
            </p>
            <p className="mt-4 font-zuko-body text-base leading-relaxed text-[#615E57] sm:text-lg">
              {doc.summary}
            </p>

            <div className="mt-8 space-y-8 border-t border-[#CBC6BD]/40 pt-8">
              {doc.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="font-zuko-display text-xl font-bold tracking-tight text-[#292723]">
                    {section.heading}
                  </h2>
                  <div className="mt-3 space-y-3 font-zuko-body text-sm leading-relaxed text-[#615E57] sm:text-base">
                    {section.body.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-10 rounded-[20px] border border-[#CBC6BD]/40 bg-[#FFF9EF] p-5 font-zuko-body text-xs leading-relaxed text-[#615E57]">
              <strong className="font-zuko-display font-bold text-[#292723]">
                {brand.legal.companyName}
              </strong>{" "}
              · {brand.legal.address} · FSSAI Lic. No. {brand.legal.fssai} · GSTIN:{" "}
              {brand.legal.gstin}
            </div>
          </article>
        </div>
      </div>
    </ShowcaseShell>
  );
}
