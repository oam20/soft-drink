import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Quote } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { brand, brandAsset } from "@/config/brand";
import { newsItems } from "@/config/showcase-data";
import { newsArticleDetails } from "@/config/phase2-data";

export function generateStaticParams() {
  return newsItems.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = newsItems.find((n) => n.slug === slug);
  if (!article) return { title: "Article Not Found" };

  return {
    title: article.title,
    description: article.summary,
    openGraph: {
      title: `${article.title} — ${brand.name}`,
      description: article.summary,
      type: "article",
      images: article.cardVariant !== "press" ? [{ url: article.image, alt: article.title }] : undefined,
    },
  };
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = newsItems.find((n) => n.slug === slug);
  if (!article) notFound();

  const detail = newsArticleDetails[article.slug];
  const related = newsItems.filter((n) => n.slug !== article.slug).slice(0, 3);
  const canonicalUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.summary,
    datePublished: article.date,
    image: article.cardVariant !== "press" ? [article.image] : [brandAsset("brand-mark.svg")],
    publisher: {
      "@type": "Organization",
      name: brand.legal.companyName,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl },
      { "@type": "ListItem", position: 2, name: "Newsroom", item: `${canonicalUrl}/news` },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: `${canonicalUrl}/news/${article.slug}`,
      },
    ],
  };

  return (
    <ShowcaseShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-[1120px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <Link
          href="/news"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/65 bg-white/60 px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10] backdrop-blur-xl transition-colors hover:bg-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Newsroom</span>
        </Link>

        <article className="mt-6 overflow-hidden rounded-[32px] border border-white/65 bg-white/65 shadow-sm backdrop-blur-2xl">
          <div className="p-6 sm:p-10 lg:p-12">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-full bg-[#0E0E10] px-3.5 py-1 font-extrabold uppercase tracking-wider text-white">
                {article.sourceLabel}
              </span>
              <span className="rounded-full border border-[#0E0E10]/15 bg-white/75 px-3 py-1 font-bold text-[#0E0E10]">
                {article.category}
              </span>
              <span className="font-semibold text-[#0E0E10]/70">
                {article.date} · {article.readTime}
              </span>
            </div>

            <h1 className="mt-5 text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0E0E10]">
              {article.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-[#0E0E10]/80">{article.summary}</p>
          </div>

          <div
            className="relative aspect-[16/9] w-full overflow-hidden border-y border-white/50"
            style={{ backgroundColor: article.accentHex }}
          >
            {article.cardVariant === "press" ? (
              <div className="flex h-full flex-col items-center justify-center p-10 text-center text-[#0E0E10]">
                <Image
                  src={brand.logo.mark}
                  alt={brand.name}
                  width={68}
                  height={68}
                  className="h-16 w-16"
                />
                <span className="mt-4 text-4xl font-black tracking-[-0.04em]">
                  {brand.name}
                </span>
                <span className="mt-2 text-xs font-extrabold uppercase tracking-[0.24em] opacity-65">
                  OFFICIAL INDIA PRESS RELEASE
                </span>
              </div>
            ) : (
              <Image
                src={article.image}
                alt={article.title}
                fill
                sizes="(min-width: 1120px) 1120px, 100vw"
                className="object-cover"
                priority
              />
            )}
          </div>

          <div className="space-y-6 p-6 sm:p-10 lg:p-12">
            {(detail?.paragraphs ?? [article.expandedBody]).map((paragraph) => (
              <p key={paragraph} className="text-base leading-[1.8] text-[#0E0E10]/85 sm:text-lg">
                {paragraph}
              </p>
            ))}

            {detail?.quote && (
              <blockquote className="rounded-[24px] border border-white/70 bg-white/70 p-6 sm:p-8">
                <Quote className="h-6 w-6 text-[#0E0E10]/40" />
                <p className="mt-3 text-lg font-semibold leading-relaxed text-[#0E0E10] sm:text-xl">
                  &ldquo;{detail.quote}&rdquo;
                </p>
                <footer className="mt-3 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/65">
                  — {detail.quoteAuthor}
                </footer>
              </blockquote>
            )}

            {detail?.keyHighlights && detail.keyHighlights.length > 0 && (
              <div className="rounded-[24px] border border-[#0E0E10]/10 bg-white/60 p-6">
                <h2 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]/70">
                  KEY HIGHLIGHTS
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm font-medium text-[#0E0E10]/85">
                  {detail.keyHighlights.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E0E10]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </article>

        {/* Related Dispatches */}
        <section aria-labelledby="related-news-heading" className="mt-14">
          <h2
            id="related-news-heading"
            className="text-2xl font-semibold tracking-[-0.02em] text-[#0E0E10]"
          >
            More from the Newsroom
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className="group flex flex-col justify-between rounded-[24px] border border-white/65 bg-white/60 p-5 backdrop-blur-xl transition-all hover:bg-white/85"
              >
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0E0E10]/65">
                    {item.sourceLabel} · {item.date}
                  </span>
                  <h3 className="mt-2 line-clamp-2 text-lg font-bold tracking-tight text-[#0E0E10]">
                    {item.title}
                  </h3>
                </div>
                <span className="mt-4 inline-flex min-h-[44px] items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]">
                  <span>Read Story</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </ShowcaseShell>
  );
}
