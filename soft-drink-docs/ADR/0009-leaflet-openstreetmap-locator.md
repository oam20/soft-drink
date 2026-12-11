# ADR-0009: Leaflet + OpenStreetMap for the store locator
- Status: Accepted
- Date: 2026-12-11

## Context
The locator must work without API keys or billing during the demo, support list+map, pincode/city search, and “use my location”.

## Decision
Use **Leaflet** with **OpenStreetMap** tiles. Store coordinates are validated at import (lat/lng required). Pincode → coordinates comes from a
`pincodes` table loaded from a dataset (verify its licence); if geocoding is needed it runs at import time, cached, respecting Nominatim’s usage policy.
Distance is computed in SQL (bounding box + Haversine). The browser geolocation API is used only after the user taps the button.

## Consequences
+ No vendor key or billing; small bundle; full control of UI.
− Public OSM tile servers have usage policies and are not meant for heavy production traffic → plan a paid/self-hosted tile provider before scale.
− No built-in routing; “Directions” links out to the user’s maps app.
− Accuracy depends on our store data quality (import validation report mitigates).

## Alternatives considered
- **Google Maps:** best data/UX but needs billing and key management; consider later if budget allows.
- **Mapbox/MapLibre with a paid tile provider:** good upgrade path and compatible with our data model.
