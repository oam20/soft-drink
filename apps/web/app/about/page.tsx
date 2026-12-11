import { PhasePreviewPage } from "@/components/showcase/PhasePreviewPage";
import { brand } from "@/config/brand";

export default function AboutPage() {
  return (
    <PhasePreviewPage
      phaseLabel="Phase 2 · Content & Brand Pages"
      title={`About ${brand.name}`}
      description="Full editorial brand story, sourcing philosophy, bottling partners, and sustainability metrics—connected to the showcase intro section."
      plannedFeatures={[
        "Founder & craft timeline with responsive editorial imagery",
        "Ingredient sourcing transparency (Indian mandarin, green cardamom, botanical extracts)",
        "Water stewardship and 100% recyclable packaging commitments",
        "SEO metadata, Open Graph cards, and Organization JSON-LD",
      ]}
    />
  );
}
