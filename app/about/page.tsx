import type { Metadata } from "next";
import Image from "next/image";
import { brandAsset } from "@/config/brand";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import {
  ZukoLifestyleGallery,
  type ZukoLifestyleItem,
} from "@/components/showcase/zuko/ZukoLifestyleGallery";

export const metadata: Metadata = {
  title: {
    absolute: "Our Story — ZUKO",
  },
  description:
    "We started ZUKO with a simple idea: everyday functional fiber drinks shouldn't look clinical or taste like a chore. They should feel bright, playful, and genuinely refreshing.",
  openGraph: {
    title: "Our Story — ZUKO",
    description:
      "Why ZUKO bottles functional fiber drinks in tall transparent glass with brushed gold caps.",
    type: "website",
  },
};

const STORY_LIFESTYLE_ITEMS: readonly ZukoLifestyleItem[] = [
  {
    src: brandAsset("our-story/image_3.png"),
    alt: "Morning refreshment with ZUKO",
    caption: "Morning refreshment",
    wide: false,
  },
  {
    src: brandAsset("our-story/image_4.png"),
    alt: "Afternoon break with ZUKO",
    caption: "Afternoon break",
    wide: false,
  },
  {
    src: brandAsset("our-story/image_1.png"),
    alt: "Weekend lifestyle with ZUKO",
    caption: "Weekend lifestyle",
    wide: true,
  },
  {
    src: brandAsset("our-story/image_5.png"),
    alt: "Everyday meals with ZUKO",
    caption: "Everyday meals",
    wide: false,
  },
];

export default function AboutPage() {
  const canonicalUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl },
      { "@type": "ListItem", position: 2, name: "Our Story", item: `${canonicalUrl}/about` },
    ],
  };

  return (
    <ShowcaseShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="bg-[#FFF9EF] font-zuko-body text-[#292723]">
        {/* Story Hero */}
        <section className="bg-[#FFF9EF] py-[72px] lg:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 lg:grid-cols-12 lg:px-16">
            <div className="flex flex-col items-start gap-6 lg:col-span-6">
              <span className="rounded-full bg-[#F6DDE5] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
                OUR STORY
              </span>
              <h1 className="font-zuko-display text-[32px] font-extrabold uppercase leading-[36px] tracking-[-0.6px] text-[#292723] text-balance lg:text-[72px] lg:leading-[76px] lg:tracking-[-1.8px]">
                FEEL GOOD. SIP HAPPY.
              </h1>
              <p className="max-w-prose font-zuko-body text-[18px] leading-[28px] text-[#615E57] text-pretty">
                We started ZUKO with a simple idea: everyday functional fiber drinks shouldn’t look
                clinical or taste like a chore. They should feel bright, playful, and genuinely
                refreshing.
              </p>
            </div>
            <div className="lg:col-span-6">
              <Image
                src={brandAsset("our-story/image_1.png")}
                alt="Friends sharing chilled ZUKO drinks outdoors"
                width={800}
                height={600}
                priority
                className="aspect-[4/3] w-full rounded-[32px] object-cover"
              />
            </div>
          </div>
        </section>

        {/* Craft & Packaging Story */}
        <section className="bg-[#EDE5D8] py-[72px] lg:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 lg:grid-cols-12 lg:px-16">
            <div className="lg:col-span-5">
              <Image
                src={brandAsset("our-story/image_2.png")}
                alt="ZUKO glass bottles with brushed gold caps"
                width={800}
                height={600}
                className="aspect-[4/3] w-full rounded-[32px] object-cover"
              />
            </div>
            <div className="flex flex-col gap-4 lg:col-span-7">
              <h2 className="font-zuko-display text-[30px] font-extrabold uppercase leading-[34px] tracking-[-0.5px] text-[#292723] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
                WHY GLASS BOTTLES?
              </h2>
              <p className="max-w-prose font-zuko-body text-[18px] leading-[28px] text-[#292723]">
                Both Lemon &amp; Ginger and Cranberry share our signature tall transparent glass
                silhouette, brushed gold cap, and transparent label—letting the cloudy, sunlit
                colour of each drink shine through.
              </p>
              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                <div className="flex flex-col gap-1 rounded-[24px] bg-[#FFF9EF] p-6">
                  <h3 className="font-zuko-display text-[20px] font-bold uppercase leading-[26px] tracking-[-0.1px] text-[#292723]">
                    Playful Minimalism
                  </h3>
                  <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                    Honest fruit graphics and our bold rounded ZUKO wordmark—zero clutter.
                  </p>
                </div>
                <div className="flex flex-col gap-1 rounded-[24px] bg-[#FFF9EF] p-6">
                  <h3 className="font-zuko-display text-[20px] font-bold uppercase leading-[26px] tracking-[-0.1px] text-[#292723]">
                    Crisp Pour
                  </h3>
                  <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                    Designed to stay cold and feel great in hand from morning to weekend.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Lifestyle Gallery */}
        <ZukoLifestyleGallery items={STORY_LIFESTYLE_ITEMS} />
      </div>
    </ShowcaseShell>
  );
}
