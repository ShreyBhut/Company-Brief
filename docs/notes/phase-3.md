# Phase 3 notes: revenue and profit charts and global view switch

## What was built and why

Phase 3 implements SPEC §7 part D and §5 with custom chart components powered by pure domain scale math and a whole-page view switch:

- **Pure chart scale and bar calculations** ([chart-scale.ts](../../src/domain/chart-scale.ts), [charts.ts](../../src/domain/charts.ts), [charts.test.ts](../../src/domain/charts.test.ts)): Computes separate zero-including rupee scales (`computeNiceScale`) for revenue and profit/loss, exact bar percentages (`barPct`) with a `2px` minimum visual indicator for any non-zero amount (`0px` for zero), full spoken `ariaLabel` descriptions per bar, `check unit` vs. `likely` flags, `Revised` markers, and `No accounts` gaps. Covered by unit tests for both views, zero values, no-accounts companies, and a 40-year company.
- **Whole-page view switch & headline note** ([ViewSwitch.tsx](../../src/ui/ViewSwitch.tsx), [story-metrics.ts](../../src/domain/story-metrics.ts), [App.tsx](../../src/App.tsx)): Uses native radio inputs (`Likely reading` vs. `As filed`) with a plain-English explanation naming the flagged year (`FY 2023-24`) from the data. Switching views updates the story narrative, all three headline figures (showing `Not comparable: check the FY 2023-24 unit` in `As filed`), and both charts/tables together.
- **Responsive charts & accessible table** ([ChartsSection.tsx](../../src/ui/ChartsSection.tsx), [DesktopCharts.tsx](../../src/ui/DesktopCharts.tsx), [DesktopRevenuePlot.tsx](../../src/ui/DesktopRevenuePlot.tsx), [DesktopProfitPlot.tsx](../../src/ui/DesktopProfitPlot.tsx), [MobileCharts.tsx](../../src/ui/MobileCharts.tsx), [ChartsTable.tsx](../../src/ui/ChartsTable.tsx)):
  - Above `640px`: stacked vertical Revenue (`navy`) and Profit/Loss (`profit` green above zero, `loss` red below zero with `"loss"`) charts sharing synchronized year columns inside a horizontal scroll container for 40-year inputs, with every value printed directly on its bar, hatched `likely` bars with warning-tinted `likely` / `filed ₹…` labels, `Revised` markers, and the empty `2020-21` column.
  - Under `640px`: horizontal bar rows with every value printed, placing the view switch before `"View as table"`.
  - `"View as table"` toggles an accessible financial table with revenue, profit/loss, YoY changes, and margins.
- **Unit and Playwright E2E coverage** ([ChartsSection.test.tsx](../../src/ui/ChartsSection.test.tsx), [App.test.tsx](../../src/App.test.tsx), [phase3.spec.ts](../../e2e/phase3.spec.ts)): Verifies both views, 40-year rendering, `>= 2px` small bars, keyboard focusability, zero horizontal overflow, and zero serious/critical `@axe-core/playwright` violations at `360px`, `390px`, and `1440px`.

## Most worth reading (10–20 lines)

1. Pure zero-including scale & `2px` bar calculation — [src/domain/charts.ts](../../src/domain/charts.ts) (lines 79–116): computes proportional zero-based bar percentages without artificial percentage floors while preserving a `2px` minimum thickness only when a value is non-zero.
2. Stretched accessible bar button without label mismatch — [src/ui/DesktopProfitPlot.tsx](../../src/ui/DesktopProfitPlot.tsx) (lines 103–129): pairs a full-column keyboard-focusable `<button aria-label={bar.ariaLabel}>` containing the plot area (`absolute top-[40px] h-[148px]`) with a sibling `pointer-events-none` printed-value overlay so screen readers get the complete spoken summary and Chromium button centering never shifts bars off the zero line.
