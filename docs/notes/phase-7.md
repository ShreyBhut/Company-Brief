# Phase 7 notes

What changed and why:

- **Shorter navy band and sticky section nav:** Tightened `TopBar` and `CompanyHeader` padding and added a slim sticky `SectionNav` (`Story`, `Charts`, `Year by year`, `Findings`) that fits on one row on phones and uses a deterministic scroll-position check to highlight the active section. Added `scroll-mt-16` / `scroll-margin-top: 4rem` on sections, single findings, and years so every in-page jump lands cleanly below the sticky bar.
- **Top story summary, figures row, and check grid:** Kept all three story sentences visible (`Set up in July 2016.`, profit/loss, money raised/borrowed) with no extra collapsible block, removed the growth-comparison sentence from the prose, and showed `since FY 2017-18, its first full year` under **Revenue growth**. Placed the three figures in a row under the headline (with latest revenue on its own row on phones), added compact `HeadlineTrendBars` (latest 10 years max, first/last year labelled, red losses, blank missing year, matching `HATCH_STYLE` stripes for likely figures), and replaced the bullet list with `CheckGrid` (icon, short title, arrow, at most 4 items then `N more to check` linking to `#findings`).
- **Smarter year labels on check cards:** `CheckGrid` uses `compareFinancialYears` and `parseFinancialYear` to use `"to"` only for consecutive years, count gaps as `"6 years between FY 2018-19 and FY 2024-25"`, and hide the year line underneath when the title already contains that year.
- **Year by year vertical timeline:** Rebuilt the ledger around a continuous vertical rail with year nodes (solid navy for accounts, accent for revised, striped for likely unit, hollow dashed ring for missing accounts). Replaced underlined links with clickable icon rows (hover colour + trailing arrow), kept grouped director changes as individual rows under their shared date, rendered markers as compact tinted tags (keeping a 44 px tap area on phones via an inner `<span>`), placed revenue and profit side by side with up/down arrows, omitted redundant `(likely figure)` on FY 2023-24's change lines while keeping it on FY 2024-25, and showed the FY 2017-18 part-year note once across both columns.
- **Large-file performance:** Deferred mounting rows inside collapsed `>10`-event years until opened, keeping 5,000-filing loads around 0.5–0.6 s with native `<details>` behaviour.
- **Spec, README, and tests:** Updated `docs/SPEC.md` sections 7–8, refreshed `docs/screenshots/laptop-1440.png` and `docs/screenshots/phone-390.png`, updated unit/E2E tests, and added `src/ui/TopSection.test.tsx` and `e2e/navigation.spec.ts`.

## 10–20 lines worth understanding

- `src/ui/SectionNav.tsx` (lines 21–33): scroll spy picking the last section whose top crossed `navBottom + 32` so jumping to a section always highlights the right tab.
- `src/ui/CheckGrid.tsx` (lines 48–69): checking whether financial years are consecutive before deciding between `"FY X to Y"` and `"N years between FY X and FY Y"`.
- `src/ui/LedgerRowParts.tsx` (lines 125–151): wrapping a small visual pill `<span>` inside a `min-h-11` `<a>` so phone tags stay thumb-friendly without looking bulky.
- `src/ui/LedgerRowParts.tsx` (lines 165–175): passing `showLikelySuffix={!accounts.isLikelyAdjusted}` and sharing the identical part-year note across both columns.
- `src/ui/LedgerRow.tsx` (lines 76–105): deferring hidden event rows until the `<details>` is opened, cutting 5,000-filing load time from 3.5 s to ~0.5 s.
