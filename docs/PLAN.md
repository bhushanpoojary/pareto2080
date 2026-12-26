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
- [x] Categories: typed `Category` on each book, `/categories/` and `/categories/<id>/` (books in order, link to the learning path), nav, footer and sitemap entries, category label on book cards and book pages. Only DevOps & Cloud Native is active; categories with no books are hidden (tested)
- [ ] Future categories, added only with their first book: Cloud Computing, Programming, Software Architecture, Databases, AI & Data Science, Banking & Finance Technology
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
- [x] Free Linux PDF download published from `public/downloads/` (guard updated)
- [x] Founder name removed from the certificate and verification page
- [x] Free assessment and certificate callout (with certificate icon) beside the book cover
- [x] "Share on LinkedIn" and "Add to LinkedIn profile" on the certificate result and verification page
### Assessments and certificates
- [x] Architecture decision: Next.js server mode + Azure Table Storage (confirmed with the author)
- [x] Question bank in `content/assessments/` (JSON, schema-validated), reusable for any book or path
- [x] 25 Linux questions: four options, one correct, explanations
- [x] Server-side question and option shuffling, 30-minute server deadline, 80% pass mark (20/25)
- [x] Server-side scoring; answers never sent before submission (tested)
- [x] Question navigation, progress indicator, countdown, resume after refresh, free unlimited retakes
- [x] Results: score, incorrect answers and explanations
- [x] Certificate eligibility checked on the server; one certificate per attempt (race-tested)
- [x] PDF certificate with logo, score, date, unique ID and QR code (QR decoded and verified)
- [x] Public verification page and certificate lookup
- [x] Azure Table Storage adapter, tested end to end against the Azurite emulator
- [x] Unit tests: selection, scoring boundary (19 vs 20), lateness, idempotency, concurrency, no answer leakage, PDF
- [x] Accessibility: radio groups, focus management, timer announcements, keyboard operable
- [x] Question bank grown to 58 Linux questions (each attempt samples 25), version bumped
- [x] Privacy notice at `/privacy/` (footer link, sitemap)
- [x] Operator tool for removal requests: `scripts/certificate-admin.mjs` (show, revoke, delete; tested on Azurite)

### Azure and delivery
- [x] Resource group `rg-pareto2080` (Central India)
- [x] Storage account `stpareto2080` (Table Storage for attempts and certificates; Blob not needed)
- [x] App Service plan `plan-pareto2080` (Linux B1) and web app `pareto2080` (Node 22, HTTPS only)
- [x] App settings configured (storage connection string, `SITE_URL`); production storage connected
- [x] GitHub Actions: verify, build, deploy with OIDC (no stored credentials), smoke test
- [x] Pipeline tested twice: pushes to `main` deployed `https://pareto2080.azurewebsites.net`
- [x] Live end-to-end test (start, submit, certificate, PDF, verification), test data removed

### Linux release gates
- [x] Final companion run on Ubuntu 24.04 LTS (WSL2, non-root): 90/90 syntax, ShellCheck 0.9.0 20/20, runtime 12/12
- [x] Site text updated to say the final checks passed
- [ ] Independent external technical/editorial review (recommended, not recorded)
- [x] Update page 2 of the book PDF (done 26 Dec 2026: only page 2 changed; 91 pages, 26 links and TOC intact), then replace `public/downloads/linux-the-essential-20-free.pdf`. Updated DOCX and PDF are in `Pareto2080\Final\updated-2026-12-26\`; originals untouched
- [x] Decide the final status label: Linux is now "Available" in `src/data/books.ts` (free PDF)

### Needs the author (cannot be done from here)
- [x] DNS records added at BigRock (A `@`, CNAME `www`, TXT `asuid` and `asuid.www`); domain bound, free managed certificates created and bound (SNI); `SITE_URL=https://pareto2080.com`; HTTP redirects to HTTPS; `www` redirects to the apex
- [ ] Review the privacy notice wording and the 33 new Linux questions for accuracy
- [ ] Choose the first sample chapter (not needed while the whole Linux book is free)

- [x] Reviewed the Linux question bank against the book text: replaced 4 questions that tested things the book does not teach (`ping`, `curl -I`, `cp -r`, `apt list`), corrected 11 chapter references, bank version bumped
- [x] Reviewed and tightened the privacy notice (controller, rights, misspelt names, attempt records)

### Docker release (Book 02)
- [x] Release verification on Docker Desktop (Engine 29.8.1, Compose v5.5.1, WSL): 34/34 syntax, ShellCheck 0.9.0 13/13, runtime 12/12 (11 labs + capstone); log saved as `release-verification.log`
- [x] Pages 1 and 2 of the PDF updated (author approval, rights terms, verification results); 65 pages and TOC intact; free PDF at `public/downloads/docker-the-essential-20-free.pdf`
- [x] Catalogue entry filled in from the book (12 chapters, 11 labs, outcomes) and marked "Available"
- [x] Question bank `content/assessments/docker.json`: 69 questions checked against the book, registered, answer-balance test now covers every bank
- [ ] Independent external review of the Docker book (recommended, not recorded)

### Kubernetes release (Book 03)
- [x] Release verification on Docker Desktop Kubernetes (v1.36.1, kubectl v1.36.1, WSL runner): 14/14 syntax, ShellCheck 0.9.0 clean, runtime 12/12 (11 labs + capstone); log saved as `release-verification.log`. Each lab used its own temporary namespace, all deleted afterwards
- [x] ShellCheck flagged SC2154 in `labs/01`, `09` and `12` `steps.sh` (variables set by `run-lab.sh`); added `# shellcheck disable=SC2154` there. Corrected companion ZIP is in `Pareto2080\K8\updated-2026-12-26\`
- [x] Pages 1 and 2 of the PDF updated; 63 pages and TOC intact; free PDF at `public/downloads/kubernetes-the-essential-20-free.pdf`
- [x] Catalogue entry filled in from the book and marked "Available"; Linux, Docker and Kubernetes are all Available, OpenShift is Planned
- [x] Question bank `content/assessments/kubernetes.json`: 66 questions checked against the book and registered
- [ ] NetworkPolicy enforcement and the optional PVC and Ingress exercises are untested (stated in the book and on the site)
- [ ] Independent external review of the Kubernetes book (recommended, not recorded)

### OpenShift release (Book 04)
- [x] Static checks: 14/14 Bash syntax, ShellCheck 0.9.0 clean after adding `# shellcheck disable=SC2154` to `labs/01`, `04` and `12` `steps.sh` (variables set by `run-lab.sh`). Corrected companion ZIP is in `Pareto2080\Openshift\updated-2026-12-26\`
- [x] Pages 1 and 2 of the PDF updated (author approval; release candidate; runtime labs pending); 63 pages and TOC intact; free PDF at `public/downloads/openshift-the-essential-20-free.pdf`
- [x] Catalogue entry filled in from the book; status `free-release-candidate`; `availability.ts` wording no longer claims the lab checks passed
- [x] Question bank `content/assessments/openshift.json`: 67 questions checked against the book and registered
- [ ] **Run the 12 labs on a live OpenShift cluster** (no `oc` or OpenShift cluster on the dev machine; the Docker Desktop cluster is plain Kubernetes). Options: Red Hat Developer Sandbox or OpenShift Local. Set `P2080_CONTEXT`, `P2080_PROJECT` and `P2080_ALLOW_ROUTE=yes` for Lab 04, then `bash verify-release.sh --confirm-local`. On success: update page 2 of the PDF, set the book to `available` and update the publication notes
- [ ] Independent external review of the OpenShift book (recommended, not recorded)
- [x] `add-book-release` skill and helper scripts for publishing a new PDF with its question bank
- [x] Fixed stale pages after deploys (Next.js on-disk route cache): deploy step now uses `clean: true`

### Retired
- ~~Deploy `out/` to a static host~~ replaced by the Azure App Service pipeline
