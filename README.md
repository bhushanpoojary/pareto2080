# Pareto2080

**Learn what matters.** The website for [pareto2080.com](https://pareto2080.com), an educational publishing platform built on the Pareto principle: focused technology books, practical labs, checklists and prerequisite-aware learning paths.

Phase 1 is a fully static site (Next.js App Router, TypeScript, Tailwind CSS). There is no database, authentication, payment gateway or backend.

> The 80/20 principle is used as a learning *philosophy* (teach the highest-value ideas first), not as a guaranteed learning outcome.

## Quick start

Requirements: Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm test` | Unit tests (Vitest): prerequisite resolution, cycle detection, search |
| `npm run typecheck` | TypeScript strict check |
| `npm run lint` | ESLint (Next.js core-web-vitals) |
| `npm run build` | Runs the public-assets guard, builds and statically exports to `out/`, then checks every internal link |
| `npm run verify` | typecheck + lint + tests + build |
| `npm start` | Serves `out/` locally (`npx serve`) |

## Deployment (static)

`npm run build` produces a self-contained site in `out/`. Upload that folder to any static host:

- **Azure Static Web Apps / Storage static website**, **Netlify**, **Cloudflare Pages**, **GitHub Pages**, **Vercel (static)**, or any web server or CDN.
- Serve with the domain `https://pareto2080.com`. Canonical URLs, the sitemap and Open Graph tags already use that origin (see `src/data/site.ts`).
- Pages are exported as `folder/index.html` (`trailingSlash: true`), which works on every static host without rewrite rules.
- If your host supports it, serve `out/404.html` for unknown URLs.

## Project structure

```
src/
  app/                    Routes (thin composition), metadata, sitemap.ts, robots.ts
  components/
    ui/                   Button, Badge, Container, Section, Breadcrumbs
    layout/               SiteHeader, SiteFooter, Logo
    books/                BookCover, BookCard, BookBrowser, AvailabilityBadge, PurchasePanel
    learning/             PathPlanner, Checklist, PathChain, ParetoDiagram
    search/               TechSearchBox (accessible combobox), SearchExperience
  domain/                 Pure TypeScript, no React or Next.js
    types.ts              Technology, Book, FreeResource, Checklist, Availability …
    prerequisites/        PrerequisiteGraph (validation), planner (ordering, known-skill handling)
    search/               engine (ranking), catalogue (technologies + books + resources)
  data/                   Typed catalogue: technologies, books, checklists, resources, site, commerce
  services/catalogue.ts   CatalogueRepository interface + static implementation
  lib/                    SEO helpers, availability labels, localStorage hook
scripts/                  check-public-assets.mjs, check-links.mjs
tests/                    Vitest unit tests
docs/PLAN.md              Build plan with progress checkboxes
```

### Architecture notes

- **Separation of concerns.** `domain/` has no framework imports. Pages read data through `CatalogueRepository`, never directly from `data/`, so a future ASP.NET Core API is added by writing a second implementation (`HttpCatalogueRepository`) and changing one export. The interface is already asynchronous.
- **Open/closed.** Adding a technology or book means adding data only.
- **Client components only where needed:** search, the path planner, checklists, the books filter and the mobile menu. Everything else is server-rendered at build time.
- **Browser-only learner state.** "I already understand X" and checklist progress are saved to `localStorage`. Nothing is sent anywhere.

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
2. Optionally add a book in `src/data/books.ts` (`status: "planned"` until it exists) and a checklist in `src/data/checklists.ts`.
3. `npm test && npm run build`. Learning-path pages, the sitemap, search and the planner pick it up automatically.

`tests/prerequisites.test.ts` includes a Java / Spring Boot / Azure / system-design graph to demonstrate that no code changes are needed.

## Freemium and premium content

- Free: learning roadmaps, topic checklists, and the **Linux release-candidate PDF** (`public/downloads/linux-the-essential-20-free.pdf`, wired through `freeDownload` in `src/data/books.ts`).
- The Linux **companion labs ZIP and the DOCX manuscript are deliberately not in `public/`.** Everything in `public/` is downloadable by anyone after a static export.
- `npm run check:assets` (run automatically before every build) fails if `public/` contains `.zip`, `.docx`, `.epub`, `.sh` and similar files, or any PDF other than `public/samples/<name>-sample.pdf` or `public/downloads/<name>-free.pdf`.
- **Adding a free sample chapter:** put the excerpt at `public/samples/<name>-sample.pdf` and set `sampleChapter: { title, pages, href }` on the book. Only publish files the author has explicitly approved.
- **Making a free book premium later:** a published PDF cannot be taken back (copies, caches, search engines). So treat today's file as the *free release-candidate edition*. When the premium edition is ready: remove `freeDownload` and delete the file, publish the premium edition as a new file in private storage (Phase 2), and never reuse the free file's URL for it.
- **Azure Blob Storage:** not needed for a free file; the static host serves it from its CDN at no extra cost. Blob Storage becomes the right home for premium files (private container, short-lived SAS links after a verified purchase). `freeDownload.href` accepts an absolute URL, so the free file can be moved to a public blob container without code changes.
- Payments are not implemented. `PurchasePanel` renders a disabled premium purchase button and a real "Ask for release news" email link. `src/data/commerce.ts` holds the future switch.

## Content honesty

The Linux book is shown as a *free release-candidate download* (the author's decision, 25 December 2026), with its test status stated plainly (final ShellCheck rerun pending). The Docker, Kubernetes and OpenShift books are *Planned*. The site contains no reviews, sales figures, testimonials, release dates or invented availability.

## Design and accessibility

- Brand: blue `#1877F2`, navy `#102A50`, white; Inter and JetBrains Mono self-hosted via Fontsource (no third-party font requests).
- White text on the pure brand blue is 4.2:1, below WCAG AA for body text, so interactive controls use `brand-600` (`#1366D6`, 5.4:1) and links use `brand-700`; `#1877F2` is used for decoration and large graphics.
- Skip link, semantic landmarks, visible focus rings, keyboard-operable combobox/switch/menu, `aria-live` status messages, reduced-motion support, print styles for checklists.

## SEO

Per-page title, description, canonical URL, Open Graph and Twitter metadata; JSON-LD for the organisation, website, author and books (no fake ratings or offers); `sitemap.xml` and `robots.txt` generated at build; the search page is `noindex`.

## Phase 2 roadmap

1. **ASP.NET Core Web API.** Read-only catalogue endpoints (`/api/technologies`, `/api/books`, `/api/resources`), backed by SQL Server or PostgreSQL. Implement `HttpCatalogueRepository` against the existing `CatalogueRepository` interface and keep the static implementation for build-time fallback. Share the prerequisite graph rules (cycle validation) on the server too.
2. **Authentication.** ASP.NET Core Identity or an external provider (Microsoft Entra External ID, Auth0): email sign-in, cookie-based sessions, optional sync of "known technologies" and checklist progress to the learner's account.
3. **Payments.** Stripe (or Razorpay/PayPal for the target markets): products for each book and bundle, hosted checkout, signed webhooks that create purchase records. Never trust the client for entitlement; handle tax and refunds.
4. **Secured PDF delivery.** Store premium PDFs and companion ZIPs in private object storage (Azure Blob Storage with no public access). The API verifies the signed-in user's purchase server-side, then issues short-lived SAS/pre-signed URLs, with audit logging, download limits and optional per-buyer watermarking. Enable `commerce.purchasesEnabled` and replace the disabled button with a checkout link.
5. **Operations.** Email list for release news, analytics with consent, CI (build, tests, link check) and preview deployments.

## Status of source material

Source files supplied by the author (manuscript, companion labs, logo, favicon) live outside this repository. Only the logo, favicon and the book metadata derived from the manuscript are used here.
