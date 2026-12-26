---
name: add-book-release
description: Publish a new or updated Pareto2080 book PDF together with its assessment (MCQ question bank, certificate-ready). Use when asked to add a book, replace a book PDF, add or extend multiple-choice questions, or mark a book Available/Planned.
---

# Add or update a book release (PDF + assessment)

Work through these steps in order. Do not skip verification: the site serves the PDF publicly and issues certificates from the question bank.

## 0. Gather inputs
Ask the author for anything missing: book PDF, optional DOCX, companion ZIP, title and subtitle, series number, **category** (see step 2), page count, labs/capstone/scripts counts, chapter list, free or premium, status (`planned`, `coming-soon`, `approved-pending-checks`, `free-release-candidate`, `available`), and whether an independent review exists. Never invent availability, release dates, reviews or test results. State test status exactly as the author reports it.

## 1. Free or premium? (security rule)
- **Free PDF:** copy to `public/downloads/<book-slug>-free.pdf`. Only this pattern (and `public/samples/<name>-sample.pdf`) passes `scripts/check-public-assets.mjs`.
- **Premium PDF, labs ZIP, DOCX:** NEVER put in `public/`. Keep them out of the repo until Phase 2 private storage exists. A published PDF cannot be recalled, so confirm with the author before publishing.
- Replacing an existing free PDF: overwrite the same path, keep the URL stable.
- If the PDF's own front matter states a status (e.g. "pending"), make sure it matches what the site says. To change text in a LibreOffice-made PDF, edit the PDF directly with PyMuPDF (redact old text, write new text with a metric-compatible font, then verify only that page changed, page count, links and TOC). Word's PDF export does not reproduce LibreOffice layouts. Typically only pages 1 and 2 change (cover edition line, edition cell, copyright terms line, AI disclosure, release-check paragraph, publication-status box). Use `tiro` (Times) for body text and avoid characters it cannot draw, such as an em dash (use a colon). Printing "author approved" needs the author's explicit confirmation.

## 1b. Companion labs: verify, never assume
If the book ships a companion ZIP of labs, run its `verify-release.sh --confirm-local` against an environment the author owns, then record what actually happened.
- Read the lab scripts first; run only against a personal practice target (Docker Desktop, or a personal cluster). Labs must use uniquely named resources and clean up after themselves. Check for leftovers afterwards.
- Windows + WSL: the WSL distro may lack the tool. A throwaway shim that calls `docker.exe` / `kubectl.exe` works (translate file paths with `wslpath -w`; use `curl.exe` when a Windows process opens a localhost port). Put `~/bin` on PATH for ShellCheck. Strip CRLF from helper scripts. Keep the temp copy and shims outside the repo and delete them afterwards.
- ShellCheck SC2154 on sourced `steps.sh` files (variables set by `run-lab.sh`) is a false positive: add `# shellcheck disable=SC2154` after the header comment, and give the author the corrected companion ZIP.
- Save `release-verification.log` and the corrected files in the book's `updated-<date>` folder, not in the repo.
- **No suitable environment (for example OpenShift without `oc` or a cluster):** do not claim the labs passed. Offer: publish as `free-release-candidate` with the exact untested scope stated on the book page (`publicationNotes`) and on PDF page 2, or keep `coming-soon`, or verify first (a hosted sandbox needs the author to sign in). `src/lib/availability.ts` descriptions must stay true for every book using that status. When the labs later pass, update page 2, set `available` and refresh `publicationNotes`.

## 2. Catalogue data
Edit `src/data/books.ts` (a `Book`): `slug` (`<tech>-the-essential-20`), `technologyId`, **`categoryId`**, `title`, `subtitle`, `seriesNumber`, `status`, `cover` (blurb and terminal lines), `summary`, `description[]`, `audience`, `facts[]`, `outcomes[]` plus `outcomesAreConfirmed`, `chapters[]`, `labs[]`, `pages`, `publicationNotes[]`, `freeDownload` (`href`, `label`, `format`, `sizeLabel`, `note`), `keywords`.
- Derive chapters, labs and outcomes from the real PDF text, not memory (see step 3).
- If the subject is new, add it to `src/data/technologies.ts` with its `prerequisites` (the build rejects cycles and unknown ids).
- Planned books: `outcomesAreConfirmed: false`, empty `chapters`, no counts or dates.
- Status labels live in `src/lib/availability.ts`; cover footnote logic is in `src/components/books/BookCover.tsx`.

### Categories
Categories group books by domain (learning paths group them by prerequisites; a book can appear in several paths but has one category). They live in `src/data/categories.ts` (`id` doubles as the URL slug `/categories/<id>/`, plus `name`, `summary`, `description[]`, optional `levelLabel` and `pathTargetId` = the last technology of the category's main learning path).
- Every book needs a `categoryId` that exists in `categories.ts` (`tests/categories.test.ts` enforces this).
- **DevOps & Cloud Native** (`devops-cloud-native`) holds Linux, Docker, Kubernetes and OpenShift. Put new DevOps/infrastructure books there (for example Git, CI/CD, Helm, Terraform when the author files them under it).
- For a book in a new domain, add the category in the same change as its first book. Suggested future domains: Cloud Computing, Programming, Software Architecture, Databases, AI & Data Science, Banking & Finance Technology. Do not add a category speculatively: a category with no books is hidden by `activeCategories` (nav, `/categories/`, sitemap and static pages), so there are never empty shelves.
- Pages, the sitemap entry, the book card label and the book page category link appear automatically. Update the Categories wording in `README.md` only if behaviour changes.

## 3. Extract the book text (source of truth for questions)
```bash
pip install pymupdf
python scripts/extract-book-text.py "<book.pdf>" book.txt     # page-marked text
```
Keep `book.txt` outside the repo (do not commit book text).

## 4. Write the assessment
Create the bank with `node scripts/new-assessment.mjs <slug> <book-slug|technology-id> <CODE> [--path]`, then fill `content/assessments/<slug>.json`. Rules (enforced by `src/domain/assessment/schema.ts` and `npm test`):
- Exactly **four options** and one correct `answer` index (0-3); `explanation` of at least 20 characters.
- At least `questionCount` (25) questions; aim for **50+** so retakes differ (each attempt samples 25).
- Unique `id` (lowercase letters, digits and hyphens, **at most 31 characters**), unique prompt, no duplicate options in a question.
- Every question must be answerable **from the book**. Reference the chapter the book actually covers it in (`"reference": "Chapter 5"`); if a question tests something the book does not teach, replace it.
- Wrong options must be plausible but clearly wrong. No trick questions, no "all of the above", no opinion questions. Spread topics across all chapters. Keep correct answers' wording length similar to distractors.
- Display order is shuffled per attempt, so authored positions do not matter, but avoid one position holding >40%.
- Bump `version` whenever any question changes (older in-progress attempts are rejected safely).

Check coverage against the book:
```bash
python scripts/check-assessment-coverage.py book.txt content/assessments/<slug>.json
```
It lists backticked commands and correct answers whose command word or options never appear in the book. It is a heuristic (it cannot see a flag that appears elsewhere in the book), so it does not replace reading every question against the book text. Fix or replace every MISSING item, then re-read each question for factual accuracy and check its `reference` chapter against the book.

Register it in `content/assessments/index.ts` (import the JSON and add it to `sources`). The book page callout, assessments index and sitemap pick it up automatically.

## 5. Docs and plan
Update `README.md` if behaviour changed and tick/add items in `docs/PLAN.md`. If the catalogue claims counts (pages, labs, questions), make them match.

## 6. Verify
```bash
npm run verify        # typecheck, lint, tests, build, public-asset guard, link check
```
If `npm run dev` is running, build with `NEXT_DIST_DIR=.next-verify npm run build` and delete `.next-verify` afterwards. Run the free-download guard negative test only if you changed `scripts/check-public-assets.mjs`.

## 7. Ship and confirm live
Commit and push to `main`; GitHub Actions (`.github/workflows/deploy.yml`) verifies and deploys to Azure App Service (`pareto2080` in `rg-pareto2080`). Then confirm on **https://pareto2080.com**, not only in tests:
- The book page shows the new status, facts and PDF link; the PDF downloads and matches the file you intended (compare size or hash). The book appears on `/categories/<category>/` and `/books/`, and no page still describes it as planned.
- `/assessments/<slug>/` loads; a full attempt returns 25 questions without answer keys, scores correctly, and (if passed) issues a certificate. Remove test certificates afterwards with `node scripts/certificate-admin.mjs delete <id>` (needs `AZURE_STORAGE_CONNECTION_STRING`).
- If the live page still shows old content after a successful deploy, the on-disk Next.js cache is stale: the deploy step uses `clean: true`; as a manual fix delete `.next/server/route-cache` on the web app and restart it.

## Do not
- Publish premium files, companion ZIPs or DOCX under `public/`.
- Commit connection strings, `.env` files or book text.
- Describe certificates as accredited; they are free certificates of achievement.
