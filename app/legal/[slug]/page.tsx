import { PhasePreviewPage } from "@/components/showcase/PhasePreviewPage";

const titles: Record<string, string> = {
  privacy: "Privacy Policy (DPDP Act Aligned)",
  terms: "Terms of Use",
  refund: "Refund & Cancellation Policy",
  shipping: "Shipping & Delivery Policy",
  grievance: "Grievance Officer & Consumer Support",
};

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pageTitle = titles[slug] ?? "Legal & Compliance";

  return (
    <PhasePreviewPage
      phaseLabel="Phase 2 & 7 · India Compliance Pages"
      title={pageTitle}
      description="Required India e-commerce, DPDP Act, and Razorpay KYC legal disclosures—ready for CA/legal review prior to live payments."
      plannedFeatures={[
        "Seller legal entity, GSTIN, FSSAI licence, and registered address",
        "Clear cancellation window, auto-refund rules, and shipping timelines",
        "DPDP data-subject export and deletion request workflow",
        "Designated Grievance Officer contact details",
      ]}
    />
  );
}
