# Pareto2080 — Build Plan

Tick a box only when the objective is implemented **and** verified (test, build or visual check).

## 0. Proposed architecture

```
src/
  app/                      Next.js App Router (routes, metadata, sitemap, robots) — thin, composition only
  components/
    ui/                     Primitives: Button, Badge, Container, Section …
    layout/                 SiteHeader, SiteFooter, MobileNav
    books/                  BookCover, BookCard, AvailabilityBadge, PurchasePanel
    learning/               PathPlanner (interactive), Checklist
    search/                 TechSearchBox (combobox), SearchExperience
  domain/                   Pure TypeScript — no React, no Next.js
    types.ts                Technology, Book, Resource, Availability …
    prerequisites/          graph validation, topological resolver, planner (unit-tested)
    search/                 scoring / matching (unit-tested)
  data/                     Typed catalogue: technologies, books, resources, site config
  services/                 CatalogueRepository interface + StaticCatalogueRepository
                            (swap for an ASP.NET Core HTTP implementation in Phase 2)
  lib/                      SEO helpers, JSON-LD, local-storage hook
scripts/                    check-public-assets (guards against shipping premium files)
tests/                      Vitest unit tests
```

Principles: domain is framework-free (SRP / DIP); pages depend on `CatalogueRepository`, not on data files
(OCP — add a technology or book by adding data only); client components only where interaction is needed.

## 1. Plan

### Foundation
- [x] Locate supplied assets (logo, favicon, Linux book PDF/DOCX, companion ZIP, checklists)
- [x] Confirm contact details and founder bio with the author
- [x] Propose structure and architecture (this document)
- [x] Scaffold Next.js (App Router, TS strict) + Tailwind + Lucide + Vitest + ESLint
- [x] Brand tokens (colours, typography), logo/favicon wired in

### Domain & data
- [x] Typed models (Technology, Book, Resource, Availability)
- [x] Prerequisite graph: validation (cycles, unknown ids, duplicates)
- [x] Prerequisite resolver: ordered path, shared prerequisites, "already known" handling, multi-target plans
- [x] Search matching/scoring (names, aliases, books, resources)
- [x] Unit tests for resolver, cycle detection and search
- [x] Catalogue data: Linux (approved, pending checks), Docker, Kubernetes, OpenShift (planned)
- [x] `CatalogueRepository` abstraction for a future API

### UI & pages
- [x] Header / footer / mobile navigation / skip link
- [x] Book cover component, book card, availability badges
- [x] Home (hero, search, featured books, philosophy, journeys, free resources, author)
- [x] Books index with filter
- [x] Book detail pages (SEO, outcomes, chapters, prerequisites, status, future purchase panel)
- [x] Learning Paths index + per-technology path pages
- [x] Interactive prerequisite planner (mark known, remaining prerequisites, persisted locally)
- [x] Search results page (books, resources, "show prerequisites")
- [x] Free Resources (roadmap, checklists, sample chapter policy)
- [x] About and Contact pages
- [x] 404 page

### Quality
- [x] SEO metadata, Open Graph, JSON-LD, sitemap.xml, robots.txt, canonical URLs
- [x] Accessibility pass (landmarks, skip link, focus rings, keyboard combobox/switch/menu, contrast reasoning; manual, no automated audit)
- [x] Public-assets guard (no premium PDFs/ZIPs in `public/`; negative-tested)
- [x] Lint, type-check, unit tests green (24 tests)
- [x] Production build + static export (`out/`) green
- [x] Internal link check on the export (no broken links)
- [x] Visual verification: desktop (1280), tablet (820), mobile (390), no horizontal overflow

### Delivery
- [x] README (setup, scripts, deployment, adding technologies/books)
- [x] Phase 2 roadmap (ASP.NET Core, payments, auth, secured PDF delivery)

### Open items for the author
- [x] Free Linux PDF download published from `public/downloads/` (guard updated)

### Assessments and certificates
- [x] Architecture decision: Next.js server mode + Azure Table Storage (confirmed with the author)
- [x] Question bank in `content/assessments/` (JSON, schema-validated), reusable for any book or path
- [x] 25 Linux questions: four options, one correct, explanations
- [x] Server-side question and option shuffling, 30-minute server deadline, 80% pass mark (20/25)
- [x] Server-side scoring; answers never sent before submission (tested)
- [x] Question navigation, progress indicator, countdown, resume after refresh, free unlimited retakes
- [x] Results: score, incorrect answers and explanations
- [x] Certificate eligibility checked on the server; one certificate per attempt (race-tested)
- [x] PDF certificate with logo, founder name, score, date, unique ID and QR code (QR decoded and verified)
- [x] Public verification page and certificate lookup
- [x] Azure Table Storage adapter, tested end to end against the Azurite emulator
- [x] Unit tests: selection, scoring boundary (19 vs 20), lateness, idempotency, concurrency, no answer leakage, PDF
- [x] Accessibility: radio groups, focus management, timer announcements, keyboard operable
- [ ] Production: create the Azure Storage account and set `AZURE_STORAGE_CONNECTION_STRING`
- [ ] Add more Linux questions (the bank has exactly 25), plus privacy notice before launch

### Azure and delivery
- [x] Resource group `rg-pareto2080` (Central India)
- [x] Storage account `stpareto2080` (Table Storage for attempts and certificates; Blob not needed)
- [x] App Service plan `plan-pareto2080` (Linux B1) and web app `pareto2080` (Node 22, HTTPS only)
- [x] App settings configured (storage connection string, `SITE_URL`)
- [x] GitHub Actions: verify, build, deploy with OIDC (no stored credentials), smoke test
- [x] Pipeline tested: push to `main` deployed `https://pareto2080.azurewebsites.net`
- [x] Live end-to-end test (start, submit, certificate, PDF, verification), test data removed
- [x] Certificate no longer shows the founder name; assessment callout beside the book cover; LinkedIn share
- [ ] Attach `pareto2080.com` (DNS at the registrar), then set `SITE_URL=https://pareto2080.com`
- [ ] Add a privacy notice and more Linux questions
- [ ] Choose and approve a free sample chapter (not needed while the whole Linux book is free)
- [ ] Finish the final companion ShellCheck rerun (20/20), then set the Linux status to "available" in `src/data/books.ts`
- [ ] Deploy `out/` to the pareto2080.com host
