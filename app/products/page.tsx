import { PhasePreviewPage } from "@/components/showcase/PhasePreviewPage";

export default function ProductsPage() {
  return (
    <PhasePreviewPage
      phaseLabel="Phase 2 & 3 · Catalog & Live Inventory"
      title="Full Product Catalog"
      description="Complete listing of launch products and variants (250 ml cans, 600 ml reserve glass, 6-packs, and 24-can cases) backed by PostgreSQL inventory in Phase 3."
      plannedFeatures={[
        "Live variant availability & low-stock indicators (<= 10 units)",
        "MRP strike-through, selling price in INR, and tax-inclusive badges",
        "Pincode serviceability & estimated delivery days check",
        "Role-aware wholesale pricing tiers for approved B2B buyers",
      ]}
    />
  );
}
