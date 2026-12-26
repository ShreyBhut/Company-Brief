# Company Brief

Turn a company's filings JSON into a plain-English story that a business owner, CA, or lawyer can read in a minute. Everything runs in the browser — no files are uploaded.

Live site: https://company-brief-nine.vercel.app/

## Screenshots

| Laptop (1440px)                                                                                                                                                                            | Phone (390px)                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Laptop view showing the compact graphite header, sticky section nav, story headline, three headline figures with mini trend bars, and things to check](docs/screenshots/laptop-1440.png) | ![Phone view showing the compact graphite header, single-row sticky nav, story headline, and headline figures with mini trend bars](docs/screenshots/phone-390.png) |

## Reading experience & UI highlights

- **Compact graphite header** — company name, incorporated/latest-accounts subtitle in _Source Serif 4_ italic, and **Open another file** on the right.
- **At-a-glance story & KPIs** — plain-English headline, opening narrative, three headline figures with mini trend bars, and a sticky single-row section nav (`Story`, `Charts`, `Year by year`, `Findings`).
- **Collapsible "Things to check" pill** — collapsed by default as a bright yellow highlight pill matching the finding group headings (**Please check**, **Handled for you**, **Good to know**).
- **Interactive charts & table** — switch between **Likely figures** (default) and **As filed**, toggle between custom bar charts and a full data table, and click any bar to open its source filing.
- **Year-by-year ledger** — every year card is collapsible (open by default). Click anywhere on a year's header bar to open or close it; marker badges jump directly to the linked finding without toggling the card.
- **Editorial findings cards** — **Please check** cards start open; **Handled for you** and **Good to know** start collapsed. Each card lays out **What we found**, **What we did**, and **What to confirm** (with a red alert icon), compact `FY <year>` jump chips, and mobile-friendly year labels stacked below long titles.
- **True editorial typography** — self-hosted variable fonts (`Inter` and `Source Serif 4`, including real italic font files) from Fontsource, with italic accents reserved for narrative prose, notes, dates, and _What to confirm_ guidance.

## How data problems are handled

Every rule is general and never changes the original file:

- **Duplicate filings** — identical records (after normalizing dates and whitespace) are counted once. Same ID with different values is kept as a conflict for review.
- **Mixed date formats** — accepts `YYYY-MM-DD` and `DD/MM/YYYY` (Indian day-first order), rejects impossible dates like `31/02`, and displays them as `11 Jul 2016`.
- **Mixed units** — converts rupees, lakhs, and crores to whole rupees with `Math.round` so years compare on one scale.
- **Revised accounts** — uses the latest filing for a financial year, marks earlier ones as replaced, and shows the difference instead of adding them.
- **Probable unit mistakes** — checks each year against nearby years one at a time (using the geometric mean for even neighbour counts). In **Likely figures** (default), a single matching unit is shown with a hatched bar and the filed value beside it. **As filed** shows raw numbers and marks affected changes `not comparable`.
- **Loan dates** — matches registrations and repayments by lender and amount, flags repayments filed before registration or with no registration, and keeps both dates as filed.
- **Missing accounts & annual returns** — marks gaps between the first and last accounts on file (`not in this file`, never accusing the company). Years after the latest accounts are never marked missing or overdue.
- **Unreadable accounts figures** — keeps the year on the timeline, leaves its figures out of charts and totals, and flags it instead of calling it missing accounts.
- **Late filings & part first year** — notes accounts filed after 30 November (including the FY 2019-20 COVID-19 extension) and skips growth comparisons from a part first year.
- **Bad input & big files** — refuses empty files, bad JSON, wrong shapes, and files over 5 MB with plain messages. Keeps valid records when some rows fail, and collapses long lists for 5,000 filings or 40 years.

The footer provides **Download original JSON** (returns the loaded file byte for byte) and **Download cleaned data and findings (JSON)** (reflects the active **Likely figures** / **As filed** view while keeping original filed values alongside).

## Architecture

```mermaid
flowchart LR
  Input["JSON text (?raw or uploaded File)"] --> Parse["parse.ts (Zod v4)"]
  Parse --> Norm["normalize.ts"]
  Norm --> Checks["checks/*.ts (1 rule per file)"]
  Checks --> Story["story.ts (buildStory)"]
  Story --> UI["React UI (src/ui/)"]
```

- `src/domain/` is pure TypeScript: no React, no DOM, no clock. Today's date is passed in from `App.tsx` (the device's local date) or fixed in tests.
- `src/ui/` only renders `CompanyStory` and calculates nothing.
- `src/data/filings.json` is the made-up sample company, verified by a SHA-256 test so it never changes.
- `vercel.json` sets security headers including a Content Security Policy; `vite.config.ts` loads the same headers for `vite preview`.

## Tech stack

- **App:** Vite, React, TypeScript (`"strict": true`), Tailwind CSS v4 (`@tailwindcss/vite`)
- **Validation & UI:** Zod v4, lucide-react, Fontsource (`Inter` & `Source Serif 4`, upright + italic), native `<dialog>`, `<details>`, and radio inputs
- **Quality & tests:** Prettier, Oxlint, TypeScript (`tsc -b --noEmit`), Vitest + Testing Library (28 files / 123 tests), Playwright + `@axe-core/playwright` (26 end-to-end & accessibility tests), GitHub Actions CI

## How to run

Requires Node 24 LTS (minimum 22.12).

```bash
npm install
npm run dev      # local dev server
npm run check    # Prettier, Oxlint, TypeScript, Vitest
npm run build    # production build in dist/
npm run e2e      # Playwright + axe against vite preview with CSP headers
npm run report   # print the story and findings for a JSON file in the terminal
```

## What was left out and why

- **Backend, login, and database** — not needed; files stay private on the reader's device.
- **Dark theme** — the design is a light annual-report layout.
- **PDF export** — out of scope for this project.
- **Comparing multiple companies** — out of scope for this single-company story view.
- **Chart library & UI kit** — custom bars and native `<dialog>`, `<details>`, and radio inputs keep the bundle small and easy to explain.
