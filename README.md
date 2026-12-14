# lease-scout

> Renter's housing-search tracker: compare listings by true monthly cost, track showings, applications, documents and lease deadlines on Windows and Android.

## Overview
`lease-scout` keeps a whole rental search in one place. Each candidate home gets one card holding rent, fees, utilities, commute, showing time, application status, required documents and lease offer. A comparison view ranks candidates by **true monthly cost** and a calendar of deadlines shows what needs answering next.

## Motivation
A rental hunt runs across listing sites, email threads, text messages and notes. Application deposits, document requests, showing times and "reply by Friday" deadlines get lost. Existing apps are either listing marketplaces or landlord-side rent trackers; none help the renter run the search itself.

## Target users
- People moving house who are touring and applying for several rentals at once.
- Households coordinating a move around a lease end date or school year.

## Concrete use cases
- Log six listings and see which costs least per month once fees, utilities, parking and pet rent are included.
- Remember which landlord asked for a phone number and which wants pay stubs.
- See that the current lease ends 12/27 but the new move-in is 1/1 and spot the gap.
- Compare 12-month and 18-month lease offers side by side.

## Intended workflow
1. Add a listing (address, rent, link, notes) - from the app, or paste a URL.
2. Fill in fees and utilities; the app computes true monthly cost.
3. Schedule showings and mark application steps (applied, documents sent, approved, lease received, signed).
4. Tick off the per-listing document checklist (ID, pay stubs, references).
5. Compare shortlisted homes, pick one, export a summary.

## MVP features
- Listing cards with status pipeline and notes
- True-monthly-cost calculator and side-by-side compare
- Showing and deadline list with local reminders
- Document checklist templates, reusable across listings
- Move-date gap check (current lease end vs new move-in)
- JSON/CSV export and import

## Non-goals
- No listing scraping or marketplace; no landlord/property-management features.
- No legal, financial or credit advice. Figures are the user's own entries; this is not legal advice.
- No tracking, analytics or ads.

## Privacy, permissions, data
Data lives in a local store on the device (SQLite/IndexedDB). No account is required. Optional permission: notifications for reminders. Files attached to a checklist are referenced, not uploaded. Export/backup is a JSON file the user controls.

## Status and milestones
Scaffold only: documentation and backlog. See [PLAN.md](PLAN.md) and the GitHub issues. Nothing is built or released yet.

## Development quickstart (planned)
```
npm install
npm run lint && npm test
npm run dev          # web UI
npm run electron:dev # desktop shell
npm run build:win    # packaged Windows build
```

## Idea origin
Owner notes, December 2026 (a housing search generating many open loops), cross-checked with a store scan of Google Play House & Home (renter-side tracking is thin; LeasePocket-style apps target landlords). Angle: novel variation - flips the landlord tracker to the renter.
