# 0010 — Maps with Leaflet + OpenStreetMap

- **Status:** Accepted
- **Date:** 2026-06-26

## Context
Listings should show their exact location on a map (form: host drops a pin; detail page:
guests see "Where you'll be"). The project is **local-only** (see [0009](0009-local-only-runtime.md))
and a student build, so a paid mapping SDK with an API key, billing, and a cloud account is a
poor fit. We already load remote assets over the internet (Unsplash images), so a free,
no-key map provider is consistent with the existing setup.

## Decision
- Use **Leaflet** + **react-leaflet v5** (v5 supports the project's React 19; v4 is React 18 only).
- Tiles come from **OpenStreetMap** (`tile.openstreetmap.org`) with attribution — no API key.
- Initial map centering in the form geocodes the typed city via **OSM Nominatim**
  (`nominatim.openstreetmap.org/search`); the host then clicks/drags to set the exact spot.
- Store coordinates on the listing as optional `location.lat` / `location.lng` (Numbers, bounded
  to valid lat/lng ranges). Optional so listings created before maps stay valid; the detail-page
  map renders only when both are present.
- Markers use an inline-SVG `divIcon` in the single Rausch accent (`#ff385c`), which also avoids
  Leaflet's broken default-marker asset paths under Vite.

## Consequences
- Maps and geocoding require internet and are subject to OSM/Nominatim public rate limits — fine
  for local/student use. Offline, tiles won't load and geocoding falls back to manual pin
  placement; the rest of the app is unaffected.
- Leaflet's CSS must be imported once (done in `client/src/index.css`) or maps render broken.
- Leaflet adds ~140 kB to the client bundle (build now warns it exceeds 500 kB) — acceptable here;
  code-splitting the map routes is a future option if size matters.
- Heavier/commercial map needs (clustering, vector tiles, satellite) would warrant a new ADR.
