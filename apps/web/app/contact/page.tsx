import { PhasePreviewPage } from "@/components/showcase/PhasePreviewPage";

export default function ContactPage() {
  return (
    <PhasePreviewPage
      phaseLabel="Phase 5 · Contact & Topic Routing"
      title="Contact & Enquiries"
      description="Topic-routed enquiry form saved to the admin inbox and dispatched to configurable per-topic email addresses."
      plannedFeatures={[
        "Topics: General, Order Support, Retailer/Distributor, Press, Careers",
        "Spam defense: honeypot field, 5/hour/IP rate limit, Cloudflare Turnstile",
        "Auto-acknowledgement email to sender + Admin status workflow",
      ]}
    />
  );
}
