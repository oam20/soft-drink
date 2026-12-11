import { PhasePreviewPage } from "@/components/showcase/PhasePreviewPage";

export default function B2BPage() {
  return (
    <PhasePreviewPage
      phaseLabel="Phase 6 · Retailer & Distributor B2B"
      title="Retailer & Distributor Portal"
      description="Wholesale onboarding with 15-character GSTIN verification, admin approval workflow, MOQ tier pricing, and B2B GST invoicing."
      plannedFeatures={[
        "Business application form with GSTIN format check and expected monthly volume",
        "Admin review queue with approve/reject notes & automated email notification",
        "Case packs (24-can master cartons) with role/MOQ wholesale price tiers",
        "GST invoice PDFs displaying buyer GSTIN and CGST+SGST / IGST breakup",
      ]}
    />
  );
}
