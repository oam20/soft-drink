import { PhasePreviewPage } from "@/components/showcase/PhasePreviewPage";

export default function StoresPage() {
  return (
    <PhasePreviewPage
      phaseLabel="Phase 5 · Store Locator"
      title="Where to Buy (Store Locator)"
      description="Interactive Leaflet + OpenStreetMap store locator synchronized with a distance-sorted list of shops, cafes, restaurants, and flagship chill spots."
      plannedFeatures={[
        "Search by Indian city or 6-digit pincode",
        "Browser 'Use my location' with Haversine distance sorting (km)",
        "Filter by store type (Shop, Restaurant / Cafe, Flagship)",
        "Admin CSV bulk import with geocoding validation report",
      ]}
    />
  );
}
