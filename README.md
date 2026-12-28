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

## Features
- Listing cards with a status pipeline (interested → contacted → showing → toured → applied → approved → signed) and notes
- True-monthly-cost estimate (rent, fees, utilities, parking, pet, amortized one-time fees, free months)
- Compare view with lease-term offers, plus a move-date gap/overlap banner (current lease end vs target move-in)
- Schedule: showings, dated deadlines, overdue banner, reusable application checklist, .ics calendar export
- Reminders one hour before a showing or deadline via desktop notifications while the app is open (not yet on Android)
- Settings: light/dark theme, currency symbol, JSON/CSV export and JSON import
- Windows desktop (Electron) and Android (Capacitor) from one codebase; all data stays on your device

## Quickstart
Windows installer: download `Lease Scout Setup *.exe` from the [Releases page](../../releases) (available once v0.1.0 is published), run it, and open Lease Scout.

From source (Node.js 22+):
```
npm install
npm run dev            # opens the app in your browser at http://localhost:5173
npm run electron:dev   # desktop shell
npm run electron:build # packaged Windows installer in release/
```

### First use
1. Click **Add listing** (or press Ctrl+N), enter the address, rent and any fees, and save.
2. Open the listing and use the **Mark ...** buttons to move it through the pipeline.
3. Add two or more listings, then open **Compare** to see them ranked by true monthly cost; set your lease end and move-in dates there to check for a gap.
4. Open **Schedule** to add showings and deadlines, add the application checklist, and enable reminders.
5. Open **Settings** to change theme or currency and to export a backup.

## Screenshots
Captured from the running web build (desktop layout, 1280x800) with `scripts/screenshots.mjs`.

![Listings](docs/screenshots/listings.png)
![Compare view with move-date gap](docs/screenshots/compare.png)
![Schedule and checklist](docs/screenshots/schedule.png)

## Non-goals
- No listing scraping or marketplace; no landlord/property-management features.
- No legal, financial or credit advice. Figures are the user's own entries; this is not legal advice.
- No tracking, analytics or ads.

## Privacy, permissions, data
Data lives in a local store on the device (SQLite/IndexedDB). No account is required. Optional permission: notifications for reminders. Files attached to a checklist are referenced, not uploaded. Export/backup is a JSON file the user controls.

## Status
MVP in progress; see [PLAN.md](PLAN.md) and the GitHub issues.

## Idea origin
Owner notes, December 2026 (a housing search generating many open loops), cross-checked with a store scan of Google Play House & Home (renter-side tracking is thin; LeasePocket-style apps target landlords). Angle: novel variation - flips the landlord tracker to the renter.
