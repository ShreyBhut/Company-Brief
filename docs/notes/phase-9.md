# Phase 9 notes

What changed and why:

- **Editorial Report year boxes:** Upgraded the interior of each **Year by year** box so financial years scan like a calm annual report while keeping the Graphite palette, zero gradients/shadows, and exact test/accessibility labels.
- **Header strip, serif year, margin pill & status edge:** `src/ui/LedgerRow.tsx` renders each year title in Source Serif 4 inside a soft header band (`bg-wash/65`, `bg-warning-bg/45` for likely/unreadable/missing), moves the profit margin into a right-aligned tinted pill in the header, and adds a 3px left status border (profit green, loss red, warning amber; dashed for missing years).
- **Tinted icon tiles & two-line event rows:** `src/ui/LedgerTimelineEvent.tsx` places each filing icon inside a soft tinted square badge (`h-8 w-8 rounded-[6px]`) and splits each row into a bold headline (e.g. `Incorporated with ₹1 L share capital`, `Accounts filed`, `Annual return · 2 shareholders`) and a quiet metadata line with the filing date and directors/revision summary.
- **Bold figures, change pills & mini share bars:** Reused `buildChartModel` inside `src/ui/LedgerSection.tsx` so the UI does zero math and passes precomputed `ChartYearColumn` bar widths down. Split helpers cleanly into `src/ui/LedgerBadges.tsx` (`ChangeLine`, `MiniShareBar`, `YearMarkers`) and `src/ui/LedgerRowParts.tsx` (`LedgerFigures`), bumping amounts to `21–22px` bold `tabular-nums` with compact tinted change pills and thin proportion bars (matching striped `HATCH_STYLE` for likely-adjusted years).

## 10–20 lines worth understanding

- `src/ui/LedgerSection.tsx` (lines 36–41): reusing `buildChartModel(story.years, story.findings)` to drive the mini horizontal share bars with zero duplicated calculations in React.
- `src/ui/LedgerRow.tsx` (lines 25–53): `getCardClasses` mapping valid profit, loss, likely/unreadable, and missing years to calm left-border and header-wash treatments.
- `src/ui/LedgerTimelineEvent.tsx` (lines 42–62): `splitEventLabel` separating incorporation's inline `; directors:` list into a crisp headline plus quiet metadata line.
- `src/ui/LedgerBadges.tsx` (lines 84–106): keeping a real whitespace node (`{' '}`) between the tinted `%` pill and `vs FY ...` so screen readers and `textContent` read naturally.
