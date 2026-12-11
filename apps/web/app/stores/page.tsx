import { PhasePreviewPage } from "@/components/showcase/PhasePreviewPage";

export default function StoresPage() {
  return (
    <PhasePreviewPage
      phaseLabel="Phase 5 · Store Locator"
      title="Where to Buy (Store Locator)"
      description="Interactive Leaflet + OpenStreetMap store locator synchronized with a distance-sorted list of retailers, distributors, and HoReCa partners."
      plannedFeatures={[
        "Search by Indian city or 6-digit pincode",
        "Browser 'Use my location' with Haversine distance sorting (km)",
        "Filter by store type (Retailer, Distributor, Restaurant / HoReCa)",
        "Admin CSV bulk import with geocoding validation report",
      ]}
    />
  );
}
