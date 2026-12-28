# Pareto2080

**Learn what matters.** The website for [pareto2080.com](https://pareto2080.com), an educational publishing platform built on the Pareto principle: focused technology books, practical labs, checklists and prerequisite-aware learning paths.

The site is a Next.js App Router application (TypeScript, Tailwind CSS). Catalogue pages are prerendered at build time; the **free assessments and certificates** are the one server-backed feature, so the site now runs as a Node server (`next start` / standalone build). There are no payments or user accounts.

> The 80/20 principle is used as a learning *philosophy* (teach the highest-value ideas first), not as a guaranteed learning outcome.

## Quick start

Requirements: Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000 (assessments use in-memory storage in development only)
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm test` | Unit tests (Vitest): prerequisites, search, assessment scoring, certificate issuing and PDF |
| `npm run typecheck` | TypeScript strict check |
| `npm run lint` | ESLint (Next.js core-web-vitals) |
| `npm run build` | Public-assets guard, production build, then a check of every internal link |
| `npm run verify` | typecheck + lint + tests + build |
| `npm start` | Runs the production server (needs the environment variables below) |
| `npm run storage:local` | Starts the Azurite Table Storage emulator for local testing |

If `npm run dev` is running it locks `.next`; build elsewhere with `NEXT_DIST_DIR=.next-verify npm run build`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `AZURE_STORAGE_CONNECTION_STRING` | **Required in production.** Azure Table Storage account for assessment attempts and certificates. Without it the production server refuses to store results (it never silently falls back to memory). Locally, `UseDevelopmentStorage=true` uses Azurite. |
| `SITE_URL` | Public origin used in certificate QR codes. Defaults to `https://pareto2080.com`. |

See `.env.example`. Never commit real connection strings.

## Deployment

### Azure resources (resource group `rg-pareto2080`, Central India)

| Resource | Name | Notes |
| --- | --- | --- |
| Storage account | `stpareto2080` | Standard LRS, TLS 1.2, public blob access disabled. Table Storage holds attempts and certificates (tables are created automatically). No Blob container is needed: the free PDF is served by the web app. |
| App Service plan | `plan-pareto2080` | Linux B1 (always on) |
| Web app | `pareto2080` | Node 22 LTS, HTTPS only, startup `node server.js`, URL `https://pareto2080.azurewebsites.net` |
| Entra app registration | `gh-pareto2080-deploy` | "Website Contributor" on the web app only, with a federated credential for GitHub Actions on `main` (no stored secret) |

App settings on the web app: `AZURE_STORAGE_CONNECTION_STRING`, `SITE_URL` (now `https://pareto2080.com`), `HOSTNAME=0.0.0.0`. Certificate QR codes and share links are built from `SITE_URL` each time a PDF is generated.

### Automatic deployment

`.github/workflows/deploy.yml` runs on every push and pull request: install, typecheck, lint, unit tests, production build, public-asset guard and link check. Pushes to `main` then deploy the standalone build to the web app using OIDC login and finish with a smoke test of the live URL. Repository secrets required: `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` (identifiers, not passwords).

### Custom domain (done on 26 Dec 2026)

DNS is hosted at BigRock (name servers `dns1-4.bigrock.in`). Records in place (TTL 4 hours):

| Host | Type | Value |
| --- | --- | --- |
| `asuid` | TXT | `DE8D05EAA989F20066FDF7063E3A5F71891CE89B0AD9A66EDA1360A6252381E0` |
| `asuid.www` | TXT | same value |
| `www` | CNAME | `pareto2080.azurewebsites.net` |
| `@` (apex) | A | `20.192.171.23` (check with `az webapp config hostname get-external-ip -g rg-pareto2080 --webapp-name pareto2080`) |

Then bind the names and create the free managed certificates:

```bash
az webapp config hostname add -g rg-pareto2080 --webapp-name pareto2080 --hostname www.pareto2080.com
az webapp config hostname add -g rg-pareto2080 --webapp-name pareto2080 --hostname pareto2080.com
az webapp config ssl create -g rg-pareto2080 -n pareto2080 --hostname www.pareto2080.com
az webapp config ssl create -g rg-pareto2080 -n pareto2080 --hostname pareto2080.com
# bind each certificate: az webapp config ssl bind -g rg-pareto2080 -n pareto2080 --certificate-thumbprint <thumbprint> --ssl-type SNI
az webapp config appsettings set -g rg-pareto2080 -n pareto2080 --settings SITE_URL=https://pareto2080.com
```

The managed certificates renew automatically. `https://pareto2080.com` is the canonical host: plain HTTP redirects to HTTPS (App Service setting) and `www.pareto2080.com` redirects to the apex (`src/middleware.ts`, which reads `X-Forwarded-Host` because App Service rewrites `Host`).

### Other hosts

Any Node host works: `npm ci && npm run build && npm start`, or run `.next/standalone/server.js` with `.next/static` and `public` copied alongside it.

Backups: Table Storage has no soft delete. Consider an occasional export (Azure Storage Explorer or `azcopy`) of the `pareto2080certificates` table, since it is the source of truth for verification.

## Project structure

```
src/
  app/                    Routes (thin composition), metadata, sitemap.ts, robots.ts
    api/                  Assessment and certificate route handlers (server only)
    assessments/ verify/  Assessment pages and the public certificate verification page
  components/
    ui/                   Button, Badge, Container, Section, Breadcrumbs
    layout/               SiteHeader, SiteFooter, Logo
    books/                BookCover, BookCard, BookBrowser, AvailabilityBadge, PurchasePanel
    learning/             PathPlanner, Checklist, PathChain, ParetoDiagram
    search/               TechSearchBox (accessible combobox), SearchExperience
    assessment/           AssessmentRunner, TakingView, QuestionCard, QuestionNavigator, ResultsView, ReviewList, CertificatePanel
  domain/                 Pure TypeScript, no React or Next.js
    types.ts              Technology, Book, FreeResource, Checklist, Availability …
    prerequisites/        PrerequisiteGraph (validation), planner (ordering, known-skill handling)
    search/               engine (ranking), catalogue (technologies + books + resources)
    assessment/           definition schema, selection (shuffle), scoring, certificate ids, API types
  server/                 Server-only code (never bundled to the browser)
    assessment/           AssessmentService (all rules), repositories (Azure Table, in-memory)
    certificate/          PDF rendering (pdf-lib + QR code)
  data/                   Typed catalogue: technologies, books, categories, checklists, resources, site, commerce
  services/catalogue.ts   CatalogueRepository interface + static implementation
  lib/                    SEO helpers, availability labels, localStorage hook, assessment API client
content/assessments/      Question banks as JSON (one file per assessment) + registry
scripts/                  check-public-assets.mjs, check-links.mjs
tests/                    Vitest unit tests
docs/PLAN.md              Build plan with progress checkboxes
```

### Architecture notes

- **Server-only business rules.** Scoring, deadlines and certificate eligibility live in `src/server/assessment` and are unit-tested without a network or database through injectable clock, randomness and repository.
- **Separation of concerns.** `domain/` has no framework imports. Pages read data through `CatalogueRepository`, never directly from `data/`, so a future ASP.NET Core API is added by writing a second implementation (`HttpCatalogueRepository`) and changing one export. The interface is already asynchronous.
- **Open/closed.** Adding a technology or book means adding data only.
- **Client components only where needed:** search, the path planner, checklists, the books filter, the mobile menu and the assessment runner. Everything else is server-rendered.
- **Browser-only learner state.** "I already understand X" and checklist progress are saved to `localStorage`. An in-progress assessment keeps the learner's selected options there so a refresh does not lose them; it contains no answer key.

## The prerequisite system

Prerequisites are data (`src/data/technologies.ts`):

```ts
{ id: "docker", name: "Docker", category: "containers", summary: "…", prerequisites: ["linux"], aliases: ["containers"] }
```

`PrerequisiteGraph.from(technologies)` validates the data at construction and throws:

- `CircularDependencyError` (includes the cycle, e.g. `a → b → a`; self-dependencies too),
- `UnknownTechnologyError` (a prerequisite id that does not exist),
- `DuplicateTechnologyError`.

Because the catalogue repository builds the graph during `next build`, an invalid prerequisite map **fails the build**.

`resolvePrerequisites(graph, "openshift")` returns `linux → docker → kubernetes` in learning order. Shared prerequisites appear exactly once (diamond graphs). `buildLearningPlan(graph, targets, knownIds)` supports several targets, skips what the learner marked as known and returns the remaining recommended steps. Knowing a technology does **not** implicitly mark its prerequisites; learners choose explicitly.

### Adding a subject (e.g. Java → Spring Boot)

1. Add entries to `src/data/technologies.ts` with `prerequisites` ids (a shared prerequisite such as `linux` can be referenced by several technologies).
2. Optionally add a book in `src/data/books.ts` (`status: "planned"` until it exists) and a checklist in `src/data/checklists.ts`. Every book needs a `categoryId`.
3. `npm test && npm run build`. Learning-path pages, the sitemap, search and the planner pick it up automatically.

`tests/prerequisites.test.ts` includes a Java / Spring Boot / Azure / system-design graph to demonstrate that no code changes are needed.

### Categories

Books are grouped by subject area in `src/data/categories.ts` (shown at `/categories/` and `/categories/<id>/`). Categories organise books by domain; learning paths organise them by prerequisites, and a book can appear in several paths but has one category. Today there is one category, **DevOps & Cloud Native** (Linux, Docker, Kubernetes, OpenShift). Add a category in the same change as its first book: a category with no books is hidden everywhere (nav page, sitemap and static pages), so there are no empty shelves. `tests/categories.test.ts` checks that every book has a defined category.

## Assessments and certificates

**Learner flow.** `/assessments/` → pick a book → 25 random multiple-choice questions (four options, one correct, order shuffled) → 30-minute countdown → submit → score, missed questions and explanations → free, unlimited retakes. 80% (20/25) within the time limit unlocks a free PDF Certificate of Achievement showing the learner's name, book title, score, completion date, unique ID, the Pareto2080 logo and a QR code to `/verify/<id>/`. The certificate and verification page offer **Share on LinkedIn** and **Add to LinkedIn profile** buttons (they open LinkedIn with the public verification URL pre-filled). Certificates are described as free certificates of achievement and are **not** industry-accredited.

**Everything that matters is enforced on the server** (`src/server/assessment/service.ts`):

- Questions and option order are chosen on the server per attempt and stored with it. The API returns only prompts and options; the answer key and explanations are not sent until the attempt is submitted (tests assert this).
- The 30-minute deadline uses the server clock plus a 60-second network grace. Late attempts are scored and reviewable but **not eligible** for a certificate.
- Submission is idempotent and race-safe (Azure Table ETags): the first submission wins and repeating it cannot change the score.
- A certificate is issued only for a stored, passed, in-time attempt, at most once per attempt (concurrent requests all receive the same certificate). IDs carry 60 bits of randomness, so they cannot be guessed.
- The public verification page shows only name, book, score, date and status; answers and attempt data are never published. Learners confirm this before a certificate is created.
- Hardening: strict input validation (zod, learner-name allow-list), small request bodies, per-IP rate limits (per server instance), `Cache-Control: no-store` on API responses, security headers, and `server-only` guards so question banks cannot reach client bundles.

**Storage.** `AssessmentRepository` (`src/server/assessment/records.ts`) is a port with an Azure Table Storage adapter for production and an in-memory adapter for tests and development. The Phase 2 ASP.NET Core API would be another adapter. Tables: `pareto2080attempts` and `pareto2080certificates`.

**Privacy.** The only personal data stored is the name a learner chooses to print, plus score and date. No account, email or IP address is stored. The plain-language notice is at `/privacy/`. To honour a removal request, use the operator tool:

```bash
export AZURE_STORAGE_CONNECTION_STRING="$(az storage account show-connection-string -n stpareto2080 -g rg-pareto2080 --query connectionString -o tsv)"
node scripts/certificate-admin.mjs show   P2080-LINUX-XXXX-XXXX-XXXX
node scripts/certificate-admin.mjs revoke P2080-LINUX-XXXX-XXXX-XXXX   # verification page shows "withdrawn"; PDF stops being served
node scripts/certificate-admin.mjs delete P2080-LINUX-XXXX-XXXX-XXXX   # record removed entirely
```

### Adding an assessment for another book or path

Use the `add-book-release` skill (`.github/skills/add-book-release/SKILL.md`): it covers the PDF, catalogue entry, question authoring rules, the helper scripts (`scripts/extract-book-text.py`, `scripts/new-assessment.mjs`, `scripts/check-assessment-coverage.py`) and live verification. In short:
1. Copy `content/assessments/linux.json` (for example to `docker.json`). Set `id`, `slug`, `certificateCode` (short and uppercase, used in certificate IDs) and `subject`: `{ "type": "book", "ref": "<book slug>" }` or `{ "type": "path", "ref": "<technology id>" }`.
2. Write at least 25 questions; a bigger bank makes retakes more varied because each attempt samples 25. Each question has four `options`, an `answer` (index 0-3) and an `explanation`. Spread correct answers across positions.
3. Register the file in `content/assessments/index.ts`.
4. Run `npm test && npm run build`. The schema rejects too few questions, duplicate ids/prompts/options, bad answer indexes and unknown subjects. Pages, sitemap entries, the book-page callout and the assessments index appear automatically. Bump `version` whenever questions change.

The Linux bank has 58 questions, Docker 69, Kubernetes 66 and OpenShift 67; each attempt draws a random 25 of them, so retakes differ.

## Freemium and premium content

- Free: learning roadmaps, topic checklists, and the **free Linux, Docker, Kubernetes and OpenShift PDFs** (`public/downloads/<book>-the-essential-20-free.pdf`, wired through `freeDownload` in `src/data/books.ts`).
- The **companion labs ZIPs and the DOCX manuscripts are deliberately not in `public/`.** Everything in `public/` is downloadable by anyone after a static export.
- `npm run check:assets` (run automatically before every build) fails if `public/` contains `.zip`, `.docx`, `.epub`, `.sh` and similar files, or any PDF other than `public/samples/<name>-sample.pdf` or `public/downloads/<name>-free.pdf`.
- **Adding a free sample chapter:** put the excerpt at `public/samples/<name>-sample.pdf` and set `sampleChapter: { title, pages, href }` on the book. Only publish files the author has explicitly approved.
- **Making a free book premium later:** a published PDF cannot be taken back (copies, caches, search engines). So treat today's file as the *free first edition*. When the premium edition is ready: remove `freeDownload` and delete the file, publish the premium edition as a new file in private storage (Phase 2), and never reuse the free file's URL for it.
- **Azure Blob Storage:** not needed for a free file; the web host serves it at no extra cost. Blob Storage becomes the right home for premium files (private container, short-lived SAS links after a verified purchase). `freeDownload.href` accepts an absolute URL, so the free file can be moved to a public blob container without code changes.
- Payments are not implemented. `PurchasePanel` renders a disabled premium purchase button and a real "Ask for release news" email link. `src/data/commerce.ts` holds the future switch.

## Content honesty

The Linux, Docker and Kubernetes books are shown as *Available* as free PDFs (the author's decisions, 26 December 2026), with their test status stated plainly (final companion checks passed; no independent external review recorded). The OpenShift book is a *free release candidate*: it is approved and downloadable, but its labs have not been run on a live OpenShift cluster, and the site and the PDF say so. Once they pass, set its status to `available` in `src/data/books.ts` and update its publication notes. The site contains no reviews, sales figures, testimonials, release dates or invented availability.

## Design and accessibility

- Brand: blue `#1877F2`, navy `#102A50`, white; Inter and JetBrains Mono self-hosted via Fontsource (no third-party font requests).
- White text on the pure brand blue is 4.2:1, below WCAG AA for body text, so interactive controls use `brand-600` (`#1366D6`, 5.4:1) and links use `brand-700`; `#1877F2` is used for decoration and large graphics.
- Skip link, semantic landmarks, visible focus rings, keyboard-operable combobox/switch/menu, `aria-live` status messages, reduced-motion support, print styles for checklists.

## Analytics

Google Analytics 4 (`G-9V4DG3SPZS`) is delivered by the Google Tag Manager container `GTM-WZCGQMMT` (`src/components/analytics/Analytics.tsx`). Nothing from Google loads until a visitor clicks **Accept** on the cookie banner; **Cookie settings** in the footer changes the choice. Keep personal data out of page titles and URLs, since Analytics records both. If you add other tags in Tag Manager, update `/privacy/` to match.

## SEO

Per-page title, description, canonical URL, Open Graph and Twitter metadata; JSON-LD for the organisation, website, author and books (no fake ratings or offers); `sitemap.xml` and `robots.txt` generated at build; the search page is `noindex`.

## Phase 2 roadmap

1. **ASP.NET Core Web API.** Catalogue endpoints (`/api/technologies`, `/api/books`, `/api/resources`) and, if desired, the assessment and certificate endpoints, backed by SQL Server or PostgreSQL. Implement `HttpCatalogueRepository` and another `AssessmentRepository` adapter behind the existing interfaces. Share the prerequisite-cycle rules on the server too.
2. **Authentication.** ASP.NET Core Identity or an external provider (Microsoft Entra External ID, Auth0): email sign-in, cookie-based sessions, optional sync of "known technologies" and checklist progress to the learner's account.
3. **Payments.** Stripe (or Razorpay/PayPal for the target markets): products for each book and bundle, hosted checkout, signed webhooks that create purchase records. Never trust the client for entitlement; handle tax and refunds.
4. **Secured PDF delivery.** Store premium PDFs and companion ZIPs in private object storage (Azure Blob Storage with no public access). The API verifies the signed-in user's purchase server-side, then issues short-lived SAS/pre-signed URLs, with audit logging, download limits and optional per-buyer watermarking. Enable `commerce.purchasesEnabled` and replace the disabled button with a checkout link.
5. **Operations.** Email list for release news, CI (build, tests, link check) and preview deployments.

## Status of source material

Source files supplied by the author (manuscript, companion labs, logo, favicon) live outside this repository. Only the logo, favicon and the book metadata derived from the manuscript are used here.
