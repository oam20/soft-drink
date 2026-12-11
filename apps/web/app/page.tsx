import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { HeroSection } from "@/components/showcase/HeroSection";
import { IntroStorySection } from "@/components/showcase/IntroStorySection";
import { NewsSection } from "@/components/showcase/NewsSection";
import { VideoCardsSection } from "@/components/showcase/VideoCardsSection";
import { ProductMarqueeSection } from "@/components/showcase/ProductMarqueeSection";
import { CareersSection } from "@/components/showcase/CareersSection";

export default function HomePage() {
  return (
    <ShowcaseShell>
      <HeroSection />
      <IntroStorySection />
      <NewsSection />
      <VideoCardsSection />
      <ProductMarqueeSection />
      <CareersSection />
    </ShowcaseShell>
  );
}
