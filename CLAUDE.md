# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A local-only MERN Airbnb clone (student project). Two independent apps in one repo: `server/` (Express API) and `client/` (React + Vite). JavaScript with ES modules throughout. Runs entirely on localhost — no cloud/deploy.

## Commands

Run the two apps in separate terminals.

```bash
# Backend (http://localhost:5000)
cd server
npm install
cp .env.example .env        # first time
npm run dev                 # nodemon
npm run seed                # load 3 users + 6 listings
npm test                    # Jest + Supertest, in-memory Mongo (no DB needed)
npm test -- tests/bookings.test.js          # one test file
npm test -- -t "rejects overlapping dates"  # one test by name

# Frontend (http://localhost:5173)
cd client
npm install
npm run dev
npm run build               # use this to type/compile-check the frontend
npm run lint
```

There is no backend lint step. `npm run build` (client) is the fastest way to catch frontend import/JSX errors.

## Required setup

- MongoDB must be reachable at `mongodb://127.0.0.1:27017` (or set `MONGODB_URI` to an Atlas URI). Tests don't need it — they use `mongodb-memory-server`.
- `server/.env` is required to run (not for tests). See `server/.env.example`; key vars: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`.

## Architecture

### Authentication is cookie-based, not header-based
The server issues a JWT in an **httpOnly cookie** named `token` (see `server/src/utils/token.js`). This shapes the whole stack:
- `requireAuth` middleware reads the cookie, not an `Authorization` header.
- The client Axios instance (`client/src/lib/api.js`) sets `withCredentials: true`, and the server's CORS is configured with `credentials: true` + an explicit origin (`server/src/app.js`).
- In the browser, auth state is **not** readable from JS — it lives in the cookie. The frontend models "who am I" as a TanStack Query against `GET /api/auth/me` (`client/src/hooks/useAuth.js`), which returns `null` (not an error) on 401.
- In dev, the Vite proxy (`client/vite.config.js`) forwards `/api` → `:5000`, so browser and API are same-origin and the cookie just works.

### Server request pipeline
`server/src/server.js` (connect DB + listen) → `app.js` (build Express app, mountable for tests) → route files → controllers. The split between `server.js` and `app.js` exists so tests can `createApp()` without opening a port or real DB.

Error handling is centralized: controllers throw `ApiError` (or its helpers `notFound`/`forbidden`/`conflict`, in `utils/ApiError.js`) and are wrapped in `asyncHandler` so rejections reach the single error middleware (`middleware/error.js`), which also normalizes Mongoose validation/cast/duplicate-key errors into `{ error: { message } }`. Always follow this pattern — don't write ad-hoc `res.status(...)` error responses.

Validation uses `express-validator` chains in the route files, followed by the shared `validate` middleware that turns the first failure into a 400.

### Key domain rules (live in controllers)
- **Booking overlap** (`bookingController.js`): a date range is rejected (409) when an existing *confirmed* booking satisfies `checkIn < newCheckOut && checkOut > newCheckIn`. Back-to-back dates are allowed. Also enforced: hosts can't book their own listing, `guests <= listing.maxGuests`, and check-in can't be in the past (all covered in `tests/bookings.test.js`). `totalPrice = nights * pricePerNight` — **no fees in Phase 1** (no payment — Phase 2). The client booking UI (`ReservationCard.jsx`) must display exactly this total; don't add client-only service fees the server won't persist, or the figure shown at booking will disagree with My Trips.
- **Review aggregates**: `Listing.avgRating` / `reviewCount` are denormalized and recomputed via aggregation on every review create/delete (`reviewController.recomputeListingRating`). One review per user per listing (enforced by a unique compound index).
- **Ownership**: listing update/delete check `listing.host.equals(req.user._id)`; deleting a listing cascades to its reviews and bookings.
- Review routes are split: listing-scoped (`GET/POST /api/listings/:id/reviews`) live in `listingRoutes.js`; `PUT /api/reviews/:id` (author edits rating + comment) and `DELETE /api/reviews/:id` live in `reviewRoutes.js`. Both edit and delete are author-only (`review.author.equals(req.user._id)` → 403 otherwise) and recompute the listing aggregates afterward. The client edits in place in `ReviewSection.jsx` via `useUpdateReview`; the one-review-per-user index still applies, so editing — not re-posting — is how a guest changes their review.
- **Listing search** (`listListings`): `destination` is the user-facing search param — a partial, case-insensitive `$or` match on `location.city` **and** `location.country` (so typing a country returns results). It **takes precedence** over the older exact `city`/`country` params (set in an `else` branch) so passing both can't silently `$and`-intersect. `GET /api/listings/destinations` returns distinct `{ city, country }` pairs for the SearchBar autocomplete and is mounted **before** `/:id`. **Date availability:** passing a valid `checkIn`+`checkOut` range to `GET /listings` drops listings that have a *confirmed* booking overlapping it — reusing the same overlap rule as booking creation (`checkIn < newCheckOut && checkOut > newCheckIn`, back-to-back allowed). The client only sends the range when both dates are set and `checkIn < checkOut` (`Home.handleSearch`); SearchBar enforces check-in ≥ today and check-out > check-in via `min` attributes. SearchBar shows a quiet ✕ "clear" button (next to the Rausch search orb) whenever any field has a value; clicking it wipes the fields and calls `onSearch` with empty values, which `Home.handleSearch` maps to `setFilters({})` — i.e. back to the full listing. Keep the orb the only Rausch element; the clear button is hairline/quiet per the single-accent rule.
- **Maps** (`decisions/0010`): listings carry optional `location.lat`/`lng` (validated to real ranges; optional so pre-map data stays valid). The detail-page map renders only when both are finite — guard coords with `Number.isFinite`, not `typeof === 'number'` (which passes for `NaN` and would crash Leaflet). Client uses Leaflet + react-leaflet v5 + OpenStreetMap tiles (no API key); the form's `LocationPicker` geocodes the typed city via OSM Nominatim, lets the host click/drag the pin, and clamps coords to valid lat/lng ranges before emitting them. Markers are an inline-SVG `divIcon` in Rausch (`lib/mapIcon.js`) — keep the single-accent rule.

### Frontend data layer
All server state goes through TanStack Query hooks in `client/src/hooks/` (`useAuth`, `useListings`, `useBookings`, `useReviews`) — components don't call Axios directly. Mutations invalidate query keys (`['listings']`, `['listing', id]`, `['bookings']`, `['reviews', id]`, `['destinations']`) to refresh. The `['destinations']` autocomplete cache is `staleTime`-cached, so listing create/update/delete mutations must invalidate it (a new city won't otherwise appear in search). When adding a server interaction, add/extend a hook rather than fetching inline. External APIs that aren't our own (e.g. OSM Nominatim geocoding in `LocationPicker`) are called with `fetch` in the component, not through `lib/api.js`.

Routing is in `client/src/App.jsx`; auth-gated routes wrap their element in `<ProtectedRoute>`, which redirects to `/login` while preserving the intended path in router state.

### Styling: design tokens, not ad-hoc CSS
The UI follows `design.md` (the Airbnb design system, treated as source of truth). Its tokens are encoded into `client/tailwind.config.js` — use the named tokens, e.g. `bg-primary` (Rausch `#ff385c`), `text-ink`, `border-hairline`, `rounded-md`, `shadow-card`, font sizes like `text-display-xl` / `text-rating-display`, breakpoints `tablet`/`desktop`/`wide`. Reusable component classes (`btn-primary`, `field-input`, etc.) are defined in `@layer components` in `client/src/index.css`. Inter substitutes for the licensed Airbnb Cereal font. When building UI, reach for these tokens/classes before writing new values.

Forms use **inline validation, not native browser popups**: pass `noValidate` on the `<form>`, validate on submit into an `errors` map, render `field-input-error` (red outline) + a helper line under the field, and focus the first invalid field by `id` (see `ListingForm.jsx`, `Login.jsx`/`Register.jsx`). The listing detail photo banner (`ListingDetail.jsx` `PhotoGallery`) adapts its layout to the real image count — never pad missing photos by repeating one.

Spend visual "boldness" only on the two signature elements `design.md` calls out, and keep everything else quiet: the pill search bar + circular Rausch orb (`components/SearchBar.jsx`) and the 64px rating display flanked by laurel wreaths (`components/icons.jsx` `Laurel` + the rating card in `pages/ListingDetail.jsx`). The system is single-accent, one-shadow-tier, and photography-led — don't add gradients, extra shadow tiers, or decorative animation.

Responsive convention (matches the `design.md` breakpoint table): components collapse by *reducing columns / stacking*, never by reflowing. The card grid steps 4-up (`desktop`) → 2-up (`tablet`) → 1-up (mobile); SearchBar is a horizontal pill with hairline dividers at `tablet:` and up, but stacks its segments full-width with a full-width Search button below `tablet`. Verify any layout change at mobile width — the page must not scroll horizontally.

## Conventions

- **Decisions** are recorded as ADRs in `decisions/` (`NNNN-title.md`). When making a non-trivial architectural choice, add a new ADR; supersede rather than rewrite old ones.
- **Progress** is tracked in `tasks.md` (milestones M0–M7).
- **Phase 2 is payments** (Stripe test-mode), deliberately deferred — see `decisions/0007`. The `Booking` model already has `totalPrice` + `status` to accommodate it.
- Listing images are **URLs only** (`images: [String]`) — there is no file upload (`decisions/0004`).
- **Version control:** the repo is on the `main` branch with remote `origin` at `https://github.com/Lofi2/airbnb-clone`. `server/.env`, `node_modules/`, and build output are gitignored — never commit secrets. Push over HTTPS requires the user's own GitHub auth (no `gh` CLI installed).
