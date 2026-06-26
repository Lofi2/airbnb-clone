# 0007 — Payments deferred to Phase 2

- **Status:** Accepted
- **Date:** 2026-06-26

## Context
A real Airbnb clone charges for bookings. Integrating Stripe (even in test mode) adds setup,
webhook handling, and extra state to the booking flow. The author explicitly asked to hold
payments for a later phase and focus first on a complete, reliable core CRUD app.

## Decision
**Defer payments to Phase 2.** Phase 1 bookings are created and confirmed directly with a
computed `totalPrice`, but no money changes hands. The `Booking` model carries `totalPrice` and
a `status` field so a payment step can slot in later without reshaping the schema.

## Consequences
- Phase 1 stays focused on auth, listings, bookings, and reviews.
- Booking creation needs no external service and is fully testable offline.
- Phase 2 will add Stripe test-mode checkout; likely a `paymentStatus` field and a checkout
  endpoint/webhook. Will get its own ADR.
