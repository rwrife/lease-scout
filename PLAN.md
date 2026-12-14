# PLAN

## Scope and architecture
Single TypeScript codebase: React UI + a pure-TS domain layer (cost calculator, status pipeline, date-gap logic) with no UI imports so it is unit-testable. Persistence via a small storage interface (SQLite via better-sqlite3 on Electron, IndexedDB on web/Android) behind one repository module.

## Technology choices
- Node.js + TypeScript, Vite + React: lean, familiar, one UI for all targets.
- Electron for Windows desktop; Capacitor for Android from the same web build. Chosen over native stacks per the multi-platform rule.
- Vitest for unit tests, Playwright for screenshot tests at desktop and Android viewport sizes.
- UX approach: **platform-adaptive**: Fluent-like on Windows (title bar, keyboard shortcuts, context menus, hover, resizable panes) and Material-3-like on Android (bottom navigation, system back handling, safe areas, font scaling). Shared tokens, two layout shells.
- Application identifier: `com.infinityball.leasescout` (Android applicationId, Electron appId).

## Milestones
1. Skeleton + CI (Windows build/test)
2. Domain layer + tests
3. Listings and status pipeline UI
4. Compare view + move-date gap check
5. Showings/deadlines + reminders
6. Checklists, export/import, settings
7. Packaging and `v*` release workflow

## Testing strategy
Unit tests on the domain layer; component tests; Playwright screenshots at 1280x800 and 412x915; export/import round-trip test.

## Packaging and distribution
`.github/workflows/release.yml` on `windows-latest`, triggered by `v*` tags or manual dispatch, attaches the Windows installer to a GitHub release. Android debug APK in CI where practical; Play release is a later opt-in.

## Data model
Listing, Showing, ApplicationStep, ChecklistItem, LeaseOffer, SearchSettings (current lease end, target move-in).

## Outside services
None required. Optional later: calendar export (.ics).

## Risks
Reminder reliability differs per platform; mitigated by an in-app deadline list. Users may treat computed costs as guarantees: UI labels them as estimates from the user's entries.

## Non-goals
Scraping, marketplace, legal/credit advice, iOS/macOS targets.
