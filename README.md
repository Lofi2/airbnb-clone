# Airbnb Clone (MERN)

A full-stack Airbnb clone built with the **MERN** stack — MongoDB, Express, React, Node — as a
student portfolio project. It runs **entirely locally**.

Core features (Phase 1): user auth, property listings with full CRUD, search & filtering,
bookings with date-overlap protection, and reviews. Payments are deferred to Phase 2.

- **Design** is driven by [`design.md`](./design.md) (Airbnb design system), encoded into the
  Tailwind theme.
- **Decisions** and their rationale live in [`decisions/`](./decisions/).
- **Progress** is tracked in [`tasks.md`](./tasks.md).

## Tech stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite, React Router, TanStack Query, Axios, Tailwind CSS |
| Backend | Node.js, Express, Mongoose, JWT (httpOnly cookies), bcrypt, express-validator |
| Database | MongoDB (local) |
| Tests | Jest + Supertest + mongodb-memory-server (backend) |

## Project layout

```
airbnb_clone_byClaude/
├── client/      # React app (Vite)
├── server/      # Express API
├── decisions/   # Architecture Decision Records
├── design.md    # UI source of truth
└── tasks.md     # task tracker
```

## Prerequisites

- **Node.js** 18+ and npm
- **MongoDB** running locally (this project assumes `mongodb://127.0.0.1:27017`). A MongoDB
  Atlas connection string also works — just set `MONGODB_URI`.

## Setup & run (local)

Run the backend and frontend in two terminals.

### 1. Backend

```bash
cd server
npm install
cp .env.example .env        # then edit values as needed
npm run dev                 # starts the API on http://localhost:5000
```

`server/.env` variables:

| Variable | Example | Purpose |
|----------|---------|---------|
| `PORT` | `5000` | API port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/airbnb_clone` | database connection |
| `JWT_SECRET` | (any long random string) | signs auth JWTs |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS allowed origin |

Optional: `npm run seed` loads sample users and listings.

### 2. Frontend

```bash
cd client
npm install
npm run dev                 # starts Vite on http://localhost:5173
```

Open http://localhost:5173.

## Tests

```bash
cd server
npm test                    # Jest + Supertest, in-memory MongoDB (no DB needed)
```

## Phase 2 (planned)

- Stripe test-mode payments for bookings.
