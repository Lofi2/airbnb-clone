# Tasks — MERN Airbnb Clone

Living task tracker grouped by milestone. Update as work progresses so context stays manageable across sessions.
See [design.md](./design.md) for the UI spec and [decisions/](./decisions/) for the rationale behind each choice.

Legend: `[ ]` todo · `[~]` in progress · `[x]` done

---

## M0 — Scaffold & tracking ✅
- [x] Create `tasks.md`, `decisions/` (ADRs + template + README), `design.md`, `README.md`, `.gitignore`
- [x] Init `server/` — npm, Express skeleton, `.env.example`, scripts
- [x] Init `client/` — Vite + React + Tailwind
- [x] Encode `design.md` tokens into `client/tailwind.config.js` + load Inter font

## M1 — Backend foundation ✅
- [x] MongoDB connection helper + config from `.env`
- [x] Mongoose models: User, Listing, Booking, Review
- [x] Centralized error handler + async wrapper
- [x] Auth middleware (read JWT from httpOnly cookie)
- [x] Auth routes: register, login, logout, me (bcrypt + JWT cookie)

## M2 — Backend core CRUD ✅
- [x] Listings: list (search/filter/pagination), get, create, update, delete (+ownership)
- [x] Bookings: create (date-overlap validation), my trips, host bookings, cancel
- [x] Reviews: list, create, delete (+recompute avgRating/reviewCount)

## M3 — Backend API tests ✅ (22 passing)
- [x] Test harness: Jest + Supertest + mongodb-memory-server
- [x] Auth tests
- [x] Listings CRUD tests
- [x] Booking overlap-rejection test
- [x] Reviews tests

## M4 — Frontend foundation ✅
- [x] Axios instance (withCredentials) + QueryClient + router setup
- [x] Auth hooks/context (useMe, login, logout, register) + protected routes
- [x] App layout, three-tab top nav, light footer
- [x] Login + Register pages

## M5 — Frontend features (built to design.md) ✅
- [x] Pill search bar + Rausch search orb
- [x] Home: photo-first property-card grid + search/filter
- [x] Listing detail: image banner, amenities, 64px rating display, reviews, sticky reservation card
- [x] Booking widget (date range + guests + reserve)
- [x] Host: create/edit listing form
- [x] My Listings (host dashboard)
- [x] My Trips (guest bookings) + cancel
- [x] Responsive column-reduction per spec (verified: 4-up grid + nav tabs at ≥1128px)

## M6 — Verification & polish ✅
- [x] Seed script for sample listings/users (3 users, 6 listings)
- [x] Run server + client locally
- [x] Drive flow with Preview MCP — registered via UI → httpOnly cookie → authed /me 200
- [x] Verified against design.md: Rausch #ff385c CTA/orb, pill search bar, 64px rating display
- [x] Backend `npm test` → 22 passing

## M7 — Map feature + UX round 2 ✅
- [x] Backend: optional `location.lat`/`lng` on Listing (+ validators), `destination` OR-match filter (city/country), `GET /listings/destinations`, seed coords
- [x] Maps: Leaflet + react-leaflet v5 + OpenStreetMap tiles (ADR 0010); Rausch SVG marker; `ListingMap` (detail) + `LocationPicker` (form, Nominatim geocode + click/drag pin)
- [x] Search: destination autocomplete matching city **and** country (`useDestinations`)
- [x] ListingForm: 5 separate image-URL inputs (1 required), inline on-submit validation (red field + helper + focus), map pin
- [x] ListingDetail: adaptive gallery by photo count (no duplicated tiles) + "Where you'll be" map
- [x] Login/Register: same inline-validation pattern
- [x] Backend `npm test` → 28 passing; client `npm run build` clean

---

## Phase 2 (deferred)
- [ ] Stripe test-mode payments for bookings
