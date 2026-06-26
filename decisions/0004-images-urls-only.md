# 0004 — Images: URLs only

- **Status:** Accepted
- **Date:** 2026-06-26

## Context
Listings need photos. Options ranged from full upload handling (Cloudinary/S3), to local disk
storage via Multer, to simply storing image URLs. The author wanted to avoid external accounts
and upload complexity for the first build.

## Decision
Store listing images as an **array of URL strings** that the host pastes in. No file upload,
no storage service.

## Consequences
- Zero upload infrastructure; the `images` field is just `[String]` on the Listing model.
- Hosts must supply hosted image URLs (e.g. Unsplash) — acceptable for a demo/portfolio app.
- Easy to upgrade later to Cloudinary/Multer by swapping the create/edit form's image input and
  adding an upload endpoint; the model stays URL-based. Would warrant a new ADR.
