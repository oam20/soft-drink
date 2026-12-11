import { PhasePreviewPage } from "@/components/showcase/PhasePreviewPage";
import { showcaseProducts } from "@/config/showcase-data";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const matched = showcaseProducts.find((p) => p.slug === slug);

  return (
    <PhasePreviewPage
      phaseLabel="Phase 2 · Product Detail & Pincode Check"
      title={matched ? `${matched.name} — ${matched.variantLabel}` : "Product Detail"}
      description={
        matched
          ? matched.description
          : "Dedicated product detail page with gallery, variant picker, nutrition facts, and 6-digit Indian pincode serviceability check."
      }
      plannedFeatures={[
        "Interactive pack/size variant switcher (Single, 6-Pack, 600 ml Glass, 24-Can Case)",
        "Legal Metrology & FSSAI nutrition table + ingredients declaration",
        "6-digit Indian pincode delivery check before adding to cart",
        "Product JSON-LD structured data for Google rich snippets",
      ]}
    />
  );
}
