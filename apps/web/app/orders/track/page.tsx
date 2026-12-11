import { PhasePreviewPage } from "@/components/showcase/PhasePreviewPage";

export default function OrderTrackPage() {
  return (
    <PhasePreviewPage
      phaseLabel="Phase 4 · Orders & Tracking"
      title="Track Your Order"
      description="Real-time order timeline for both registered buyers and guest checkouts using Order Number (SD-YYYYMMDD-NNNNNN) + email or mobile."
      plannedFeatures={[
        "Full order lifecycle timeline (pending payment → paid → processing → shipped → delivered)",
        "Courier name, AWB tracking number, and carrier link",
        "Downloadable GST Invoice PDF via signed expiring URLs",
      ]}
    />
  );
}
