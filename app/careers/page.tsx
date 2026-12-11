import { PhasePreviewPage } from "@/components/showcase/PhasePreviewPage";
import { brand } from "@/config/brand";

export default function CareersPage() {
  return (
    <PhasePreviewPage
      phaseLabel="Phase 2 · Content & Brand Pages"
      title={`Careers at ${brand.name}`}
      description="Department overview, culture principles, and open roles across Flavor R&D, City Distribution, Cold-Chain Ops, and Brand Studio."
      plannedFeatures={[
        "Filterable open roles by department and city (Mumbai, Bengaluru, Delhi NCR, Pune)",
        "Direct link to topic-routed Careers enquiry form",
        "Benefits, tasting lab culture, and equal opportunity statement",
      ]}
    />
  );
}
