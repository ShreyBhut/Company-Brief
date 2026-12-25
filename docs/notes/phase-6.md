# Phase 6 notes

What changed and why:

- **Fixed real-world date & tests:** Removed `FIXED_TODAY` from `src/App.tsx`. The app now uses the device's current local calendar date (`getLocalTodayIso()`), while `App` accepts an optional `today` prop for unit tests and Playwright E2E tests fix the browser clock with `page.clock.setFixedTime('2026-12-24T12:00:00')`.
- **Consistent part-year rule:** In `src/domain/story-metrics.ts`, `computeProfitChange` now checks `prevIsPartYear` before `loss_to_profit`, so FY 2017-18 reports `"Not compared: FY 2016-17 was a part year"` for both revenue and profit.
- **Grammar for 3+ loss years:** `src/domain/story-narrative.ts` now joins 3 or more loss years with commas and one `"and"` (e.g. `FY 2021-22, FY 2022-23 and FY 2023-24`).
- **Tablet & laptop charts:** Switched the horizontal-row chart breakpoint from `640px` to `1024px` (`lg:`) so tablets never clip the latest years, updated `docs/SPEC.md` (`1024px` and `Sample Bank`), made long laptop charts open scrolled to the latest years, and added a compact chart legend that shows `"Likely figure"` only when a likely-adjusted bar is currently shown.
- **Table, header, and phone polish:** Allowed prose columns in `ChartsTable` to wrap so all 6 columns fit at `1440px` (keeping `₹8.91 L` together with `KeepUnitsTogether`), moved the sample note under the company details, gave **Latest revenue** a full row on phones, raised tap targets to at least `44px` on phones, set minimum text size to `13px`, fixed a flexbox whitespace collapse inside the check-list links, and kept download buttons visible for `filings: []`.
- **Deploy, CSP, SEO, and performance:** Added `public/favicon.svg`, `public/og-image.png`, page title/description/social preview tags in `index.html`, and security headers in `vercel.json`. `vite.config.ts` loads those same headers into `preview.headers` and preloads the two latin `.woff2` font files so mobile Lighthouse Performance jumped from 82 (CLS `0.276` from font swap) to **100**.
- **Docs & screenshots:** Rewrote `README.md` with fresh `docs/screenshots/laptop-1440.png` and `docs/screenshots/phone-390.png`, the live link, data-handling summary, Mermaid diagram, run commands, and out-of-scope list.

## 10–20 lines worth understanding

- `src/domain/story-metrics.ts` (lines 134–144): moving `prevIsPartYear` to the top of `computeProfitChange` stops profit from comparing against a 9-month first year while revenue refuses to.
- `src/domain/story-narrative.ts` (lines 91–99): formatting 1, 2, or 3+ loss years cleanly with commas and a single `"and"`.
- `src/ui/DesktopCharts.tsx` (lines 125–133): auto-scrolling the chart wrapper to `scrollWidth` when a long timeline overflows.
- `src/ui/ChartsSection.tsx` (lines 111–113): hiding the `"Likely figure"` legend swatch when no bar is currently adjusted.
- `vite.config.ts` (lines 11–47): reusing `vercel.json` headers in `vite preview` and preloading the two emitted latin `.woff2` font files to prevent CLS.
