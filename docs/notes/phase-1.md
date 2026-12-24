# Phase 1 notes: data engine

## What was built and why

Phase 1 implements the pure TypeScript data pipeline in `src/domain/` (`parse → normalize → checks → buildStory(view, today)`) with zero React, DOM, or system-clock dependencies, plus a second test fixture and the `npm run report` CLI:

- **Dates and financial years** ([dates.ts](../../src/domain/dates.ts)): Strictly parses `YYYY-MM-DD` and Indian `DD/MM/YYYY` calendar dates without `new Date(rawString)`, rejects impossible dates such as `31/02/2020`, formats display dates (`11 Jul 2016`), and maps dates to Indian financial years (`1 Apr–31 Mar`) and `30 Nov` annual-return cutoffs.
- **Integer-rupee money math** ([money.ts](../../src/domain/money.ts)): Converts `rupees`, `lakhs`, and `crores` with `Math.round` (avoiding IEEE-754 drift such as `1124.6 * 100000`) and formats amounts in `Cr`, `L`, or `en-IN` grouping with `−` for losses.
- **Record-by-record validation** ([schema.ts](../../src/domain/schema.ts), [parse.ts](../../src/domain/parse.ts)): Validates top-level structure and individual filings with Zod v4, preserves unknown forms as `"Other filing"`, keeps unreadable records out in `invalidFilings` with reasons, and retains `Accounts` records with valid `id`/`filed`/`financial_year` but bad `unit`/`revenue`/`profit` so their year still appears and is flagged instead of marked missing.
- **Normalization and deduplication** ([normalize.ts](../../src/domain/normalize.ts)): Records date formats and units seen before deduplication, removes exact duplicates after normalizing dates and whitespace, flags same-ID conflicts while keeping both records, sorts revisions per FY, and builds a contiguous FY timeline.
- **Modular checks** (`src/domain/checks/`): One rule per file covering duplicates/conflicts, mixed date formats, mixed units, revised accounts with deltas, iterative one-outlier-at-a-time unit-mistake detection, loan registration/repayment pairing, missing accounts, missing annual returns past `30 Nov`, late accounts (with FY `2019-20` COVID-19 extension note), part first year, unreadable accounts figures, and safety rules.
- **View model & CLI report** ([story.ts](../../src/domain/story.ts), [report.ts](../../src/domain/report.ts), [scripts/report.ts](../../scripts/report.ts)): Builds `CompanyStory` for both `likely` (`DEFAULT_VIEW`) and `filed` views (marking comparisons involving flagged years as `not comparable` when raw), proven against SPEC §6 and a second independent fixture ([banyan-textiles.json](../../tests/fixtures/banyan-textiles.json)).

## Most worth reading (10–20 lines)

1. Iterative one-outlier-at-a-time unit-mistake loop — [src/domain/checks/unit-mistake.ts](../../src/domain/checks/unit-mistake.ts) (lines 80–108): recomputes each year's median over up to 2 valid unflagged neighbours on each side and removes only the single worst `> 20×` outlier per pass, preventing neighbouring years or 3-year datasets from being falsely flagged.
2. Duplicate vs. conflict separation — [src/domain/normalize.ts](../../src/domain/normalize.ts) (lines 75–96): groups records by `id` and canonical fingerprint so normalized duplicates collapse to one entry while conflicting values under the same `id` stay intact and raise a check finding.
