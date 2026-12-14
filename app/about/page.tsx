import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Droplets, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { Reveal } from "@/components/showcase/Reveal";
import { brand, brandAsset } from "@/config/brand";
import { legalDocuments } from "@/config/phase2-data";

export const metadata: Metadata = {
  title: `About ${brand.name}`,
  description: `How ${brand.name} crafts botanical sparkling sodas in India with real citrus oils, low cane sugar, and circular aluminum & glass packaging.`,
  openGraph: {
    title: `About ${brand.name} — Botanical Craft & Sustainability`,
    description: brand.shortDescription,
    type: "website",
  },
};

const CRAFT_PILLARS = [
  {
    icon: Droplets,
    title: "Triple-Filtered Mountain Water",
    body: "Balanced mineral profile tuned specifically for crisp carbonation bite without harsh carbonic aftertaste.",
  },
  {
    icon: Sparkles,
    title: "Cold-Pressed Peel Oils",
    body: "Essential aromatics extracted mechanically from Nagpur mandarin, Gondhoraj lime, and Sicilian bergamot peels.",
  },
  {
    icon: Leaf,
    title: "Slow-Steeped Botanicals",
    body: "Whole green cardamom, toasted star anise, roasted chicory root, and kola nut steeped in small copper-lined kettles.",
  },
  {
    icon: ShieldCheck,
    title: "Half the Sugar, Zero Shortcuts",
    body: "4.6g to 5.2g per 100 ml using unrefined organic cane sugar — never aspartame, acesulfame-K, or high-fructose syrups.",
  },
];

const SUSTAINABILITY_METRICS = [
  {
    value: "85%+",
    label: "Recycled Aluminum Loop",
    detail: "Infinitely recyclable slim cans engineered for closed-loop Indian metro recovery.",
  },
  {
    value: "100%",
    label: "Returnable Glass Reserves",
    detail: "600 ml flint glass bottles collected through partner cafes and hospitality venues.",
  },
  {
    value: "1 : 1.2",
    label: "Watershed Replenishment",
    detail: "More freshwater restored to Maharashtra citrus belts than bottled in every run.",
  },
];

export default function AboutPage() {
  const canonicalUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl },
      { "@type": "ListItem", position: 2, name: `About ${brand.name}`, item: `${canonicalUrl}/about` },
    ],
  };

  return (
    <ShowcaseShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-[1640px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        {/* Hero Story */}
        <section
          aria-labelledby="about-hero-heading"
          className="grid gap-8 rounded-[32px] border border-white/65 bg-white/60 p-6 shadow-sm backdrop-blur-2xl sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-12"
        >
          <div className="lg:col-span-7">
            <Reveal>
              <span className="inline-flex items-center rounded-full border border-[#0E0E10]/15 bg-white/75 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]">
                OUR COMPANY · EST. MUMBAI
              </span>
              <h1
                id="about-hero-heading"
                className="mt-5 text-[clamp(2.4rem,4.8vw,4.5rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#0E0E10]"
              >
                Botanical Spark. Zero Artificial Shortcuts.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#0E0E10]/80 sm:text-lg">
                {brand.intro.statement} Born between small-batch flavor labs in Mumbai and orchards
                across India, {brand.name} reimagines everyday sparkling refreshment with real fruit
                oils, steeped whole spices, and transparent labels.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/products"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0E0E10] px-7 py-3.5 text-sm font-bold text-white transition-all hover:scale-[1.02] hover:bg-black"
                >
                  <span>Explore Our Drinks</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/careers"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#0E0E10]/20 bg-white/75 px-7 py-3.5 text-sm font-bold text-[#0E0E10] transition-colors hover:bg-white"
                >
                  <span>Meet Our Team</span>
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.1}>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] border border-white/60 bg-white/40 shadow-lg">
                <Image
                  src={brandAsset("vision-lifestyle.jpg")}
                  alt={`${brand.name} botanical craft cans chilled on ice`}
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                  priority
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Formulation Craft */}
        <section aria-labelledby="craft-heading" className="mt-16 sm:mt-20">
          <Reveal>
            <div className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#0E0E10]/70">
                FORMULATION STANDARD
              </p>
              <h2
                id="craft-heading"
                className="mt-3 text-[clamp(2rem,4vw,3.6rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0E0E10]"
              >
                Inside Every 250 ml Pour
              </h2>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CRAFT_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.title} delay={idx * 0.06}>
                  <div className="flex h-full flex-col rounded-[28px] border border-white/65 bg-white/60 p-6 backdrop-blur-2xl">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0E0E10] text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-5 text-xl font-bold tracking-tight text-[#0E0E10]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#0E0E10]/75">
                      {pillar.body}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Sustainability & Packaging */}
        <section
          id="sustainability"
          aria-labelledby="sustainability-heading"
          className="mt-16 scroll-mt-28 rounded-[32px] border border-white/65 bg-white/60 p-6 backdrop-blur-2xl sm:mt-20 sm:p-10 lg:p-12"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="relative aspect-square w-full overflow-hidden rounded-[26px] border border-white/60 bg-white/50">
                <Image
                  src={brandAsset("hero-citrus-shoot.jpg")}
                  alt="Citrus Spark cans and sustainable condensation botanical shoot"
                  fill
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <span className="inline-flex rounded-full bg-[#0E0E10] px-4 py-1 text-xs font-extrabold uppercase tracking-[0.18em] text-white">
                SUSTAINABILITY
              </span>
              <h2
                id="sustainability-heading"
                className="mt-4 text-[clamp(1.9rem,3.6vw,3.1rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#0E0E10]"
              >
                Circular Aluminum &amp; Returnable Glass by Design
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#0E0E10]/80">
                Every {brand.name} can is lightweighted without BPA internal liners, and our 600 ml
                Glass Reserve program partners with neighborhood cafes across Mumbai, Bengaluru, and
                Delhi NCR for closed-loop bottle sanitization and reuse.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {SUSTAINABILITY_METRICS.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-white/70 bg-white/70 p-4"
                  >
                    <p className="text-3xl font-extrabold tracking-tight text-[#0E0E10]">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]">
                      {metric.label}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#0E0E10]/70">
                      {metric.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Regulatory & Quality Transparency */}
        <section
          aria-labelledby="compliance-heading"
          className="mt-16 rounded-[32px] border border-white/65 bg-white/60 p-6 backdrop-blur-2xl sm:p-10"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#0E0E10]/70">
                QUALITY &amp; INDIA COMPLIANCE
              </p>
              <h2
                id="compliance-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-[#0E0E10] sm:text-3xl"
              >
                Verified Batch Traceability &amp; Transparent MRP
              </h2>
              <ul className="mt-4 grid gap-2.5 text-sm text-[#0E0E10]/80 sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0E0E10]" />
                  <span>FSSAI Central License compliant production</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0E0E10]" />
                  <span>All storefront prices in INR inclusive of GST</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0E0E10]" />
                  <span>Legal Metrology net weight &amp; shelf life printed</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0E0E10]" />
                  <span>Dedicated India Grievance Officer desk</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              {Object.values(legalDocuments)
                .slice(0, 3)
                .map((doc) => (
                  <Link
                    key={doc.slug}
                    href={`/legal/${doc.slug}`}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-[#0E0E10]/15 bg-white/80 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0E0E10] transition-colors hover:bg-white"
                  >
                    {doc.title}
                  </Link>
                ))}
            </div>
          </div>
        </section>
      </div>
    </ShowcaseShell>
  );
}
