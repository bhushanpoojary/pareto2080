---
name: add-book-release
description: Publish a new or updated Pareto2080 book PDF together with its assessment (MCQ question bank, certificate-ready). Use when asked to add a book, replace a book PDF, add or extend multiple-choice questions, or mark a book Available/Planned.
---

# Add or update a book release (PDF + assessment)

Work through these steps in order. Do not skip verification: the site serves the PDF publicly and issues certificates from the question bank.

## 0. Gather inputs
Ask the author for anything missing: book PDF, optional DOCX, title and subtitle, series number, page count, labs/capstone/scripts counts, chapter list, free or premium, status (`planned`, `coming-soon`, `approved-pending-checks`, `free-release-candidate`, `available`), and whether an independent review exists. Never invent availability, release dates, reviews or test results. State test status exactly as the author reports it.

## 1. Free or premium? (security rule)
- **Free PDF:** copy to `public/downloads/<book-slug>-free.pdf`. Only this pattern (and `public/samples/<name>-sample.pdf`) passes `scripts/check-public-assets.mjs`.
- **Premium PDF, labs ZIP, DOCX:** NEVER put in `public/`. Keep them out of the repo until Phase 2 private storage exists. A published PDF cannot be recalled, so confirm with the author before publishing.
- Replacing an existing free PDF: overwrite the same path, keep the URL stable.
- If the PDF's own front matter states a status (e.g. "pending"), make sure it matches what the site says. To change text in a LibreOffice-made PDF, edit the PDF directly with PyMuPDF (redact old text, write new text with a metric-compatible font, then verify only that page changed, page count, links and TOC). Word's PDF export does not reproduce LibreOffice layouts.

## 2. Catalogue data
Edit `src/data/books.ts` (a `Book`): `slug` (`<tech>-the-essential-20`), `technologyId`, `title`, `subtitle`, `seriesNumber`, `status`, `cover` (blurb and terminal lines), `summary`, `description[]`, `audience`, `facts[]`, `outcomes[]` plus `outcomesAreConfirmed`, `chapters[]`, `labs[]`, `pages`, `publicationNotes[]`, `freeDownload` (`href`, `label`, `format`, `sizeLabel`, `note`), `keywords`.
- Derive chapters, labs and outcomes from the real PDF text, not memory (see step 3).
- If the subject is new, add it to `src/data/technologies.ts` with its `prerequisites` (the build rejects cycles and unknown ids).
- Planned books: `outcomesAreConfirmed: false`, empty `chapters`, no counts or dates.
- Status labels live in `src/lib/availability.ts`; cover footnote logic is in `src/components/books/BookCover.tsx`.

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
- Unique `id` (lowercase, hyphens), unique prompt, no duplicate options in a question.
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
- The book page shows the new status, facts and PDF link; the PDF downloads and matches the file you intended (compare size or hash).
- `/assessments/<slug>/` loads; a full attempt returns 25 questions without answer keys, scores correctly, and (if passed) issues a certificate. Remove test certificates afterwards with `node scripts/certificate-admin.mjs delete <id>` (needs `AZURE_STORAGE_CONNECTION_STRING`).
- If the live page still shows old content after a successful deploy, the on-disk Next.js cache is stale: the deploy step uses `clean: true`; as a manual fix delete `.next/server/route-cache` on the web app and restart it.

## Do not
- Publish premium files, companion ZIPs or DOCX under `public/`.
- Commit connection strings, `.env` files or book text.
- Describe certificates as accredited; they are free certificates of achievement.
