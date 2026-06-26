# Airbnb Clone — MERN

A full-stack accommodation marketplace built on the **MERN** stack (MongoDB, Express, React, Node). Guests can search stays by destination and dates, view rich listing pages with maps and reviews, and book them; hosts can publish and manage listings and see their incoming reservations.

<p>
  <img alt="React" src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white">
  <img alt="Node" src="https://img.shields.io/badge/Node-18%2B-339933?logo=node.js&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-000000?logo=express&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-30%20passing-success">
</p>

---

## Features

**Guests**
- Search by **destination** (matches city *or* country, with autocomplete) and by **availability** — listings already booked for the chosen dates are filtered out.
- Listing detail pages with an adaptive photo gallery, amenities, host info, an interactive **map of the exact location**, and guest reviews.
- Book a stay with live date-overlap protection, guest-count limits, and a transparent price breakdown.
- "My Trips" dashboard to review and cancel bookings.

**Hosts**
- Create and edit listings with up to five photos, property details, and a click-to-pin map location.
- "My Listings" dashboard with edit/delete; deleting a listing cascades to its bookings and reviews.
- "Reservations" view of all bookings across owned listings.

**Platform**
- Cookie-based JWT authentication (auth state never exposed to client JS).
- One review per guest per listing, with denormalized average rating and review counts.
- Inline form validation throughout (no native browser popups).

## Tech stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React 19 + Vite, React Router, TanStack Query, Axios, Tailwind CSS, Leaflet / react-leaflet |
| Backend | Node.js, Express, Mongoose, JSON Web Tokens (httpOnly cookies), bcrypt, express-validator |
| Database | MongoDB |
| Testing | Jest + Supertest + `mongodb-memory-server` |
| Maps | OpenStreetMap tiles + Nominatim geocoding (no API key) |

## Architecture highlights

- **Cookie-based auth.** The API issues a JWT in an `httpOnly` cookie; the client treats "who am I" as a query against `GET /api/auth/me`. CORS is locked to the client origin with credentials enabled, and in development Vite proxies `/api`, so the browser and API are same-origin.
- **Centralized error handling.** Controllers throw a typed `ApiError` (wrapped by an `asyncHandler`); a single middleware normalizes those plus Mongoose validation/cast/duplicate-key errors into a consistent `{ error: { message } }` shape.
- **Booking integrity.** A range is rejected when a confirmed booking overlaps it (`checkIn < newCheckOut && checkOut > newCheckIn`); back-to-back dates are allowed. The same rule powers availability filtering in search.
- **Server-state layer.** All data flows through TanStack Query hooks with explicit cache-key invalidation — components never call Axios directly.
- **Design system.** The UI is built to a single source of truth ([`design.md`](./design.md)), encoded as Tailwind tokens (single accent color, one elevation tier, photography-led layouts).

Architecture Decision Records live in [`decisions/`](./decisions/).

## Project structure

```
.
├── client/        # React app (Vite) — pages, components, TanStack Query hooks
├── server/        # Express API — routes, controllers, Mongoose models, middleware
├── decisions/     # Architecture Decision Records (ADRs)
├── design.md      # UI design system (source of truth)
└── tasks.md       # milestone tracker
```

## Getting started

### Prerequisites

- **Node.js** 18+ and npm
- **MongoDB** reachable at `mongodb://127.0.0.1:27017` (or any MongoDB Atlas URI)

The backend and frontend run as two independent apps, each in its own terminal.

### 1. Backend — `http://localhost:5000`

```bash
cd server
npm install
cp .env.example .env     # adjust values as needed
npm run dev
```

`server/.env` variables:

| Variable | Example | Purpose |
|----------|---------|---------|
| `PORT` | `5000` | API port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/airbnb_clone` | database connection |
| `JWT_SECRET` | *(a long random string)* | signs auth JWTs |
| `JWT_EXPIRES_IN` | `7d` | token lifetime |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS allowed origin |

Optionally seed sample data:

```bash
npm run seed
```

This loads three users and six listings. Sample logins (password `secret123` for all): `sam@example.com` (guest), `maya@example.com` and `leo@example.com` (hosts).

### 2. Frontend — `http://localhost:5173`

```bash
cd client
npm install
npm run dev
```

Then open **http://localhost:5173**.

## API reference

All routes are prefixed with `/api`. Routes marked 🔒 require authentication; 👤 additionally require ownership.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/register` | Create an account, set auth cookie |
| `POST` | `/auth/login` | Log in, set auth cookie |
| `POST` | `/auth/logout` | Clear auth cookie |
| `GET` | `/auth/me` | Current user (`null` if signed out) |
| `GET` | `/listings` | Search / filter / paginate listings |
| `GET` | `/listings/destinations` | Distinct destinations for autocomplete |
| `GET` | `/listings/:id` | Listing detail |
| `POST` | `/listings` | 🔒 Create a listing |
| `PUT` | `/listings/:id` | 👤 Update a listing |
| `DELETE` | `/listings/:id` | 👤 Delete a listing (cascades) |
| `POST` | `/bookings` | 🔒 Create a booking |
| `GET` | `/bookings/me` | 🔒 My trips |
| `GET` | `/bookings/host` | 🔒 Bookings on my listings |
| `PATCH` | `/bookings/:id/cancel` | 🔒 Cancel a booking |
| `GET` | `/listings/:id/reviews` | List reviews for a listing |
| `POST` | `/listings/:id/reviews` | 🔒 Add a review |
| `DELETE` | `/reviews/:id` | 👤 Delete your review |

`GET /listings` supports `destination`, `checkIn`, `checkOut`, `guests`, `propertyType`, `minPrice`, `maxPrice`, `q`, `page`, `limit`, and `sort`.

## Testing

```bash
cd server
npm test                                  # full suite (in-memory MongoDB — no DB required)
npm test -- tests/bookings.test.js        # a single file
npm test -- -t "rejects overlapping"      # a single test by name
```

The frontend has no separate test step; `npm run build` in `client/` type/compile-checks the app.

## Roadmap

- **Payments** — Stripe (test mode) checkout for bookings. The `Booking` model already carries `totalPrice` and `status` to accommodate it.

## License

Released under the [MIT License](./LICENSE).
