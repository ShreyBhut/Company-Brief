# Phase 2 notes: look, header, story, headline figures, and footer

## What was built and why

Phase 2 establishes the annual-report visual system and implements page parts A, B, C, and G on top of the Phase 1 `CompanyStory` model:

- **Typography and palette tokens** ([index.css](../../src/index.css), [main.tsx](../../src/main.tsx)): Self-hosts `Source Serif 4` (`@fontsource-variable/source-serif-4`) for the company name and story headline alongside `Inter` for body prose and `tabular-nums` figures. Uses a deep navy header band (`#14213D`) with white text over warm off-white paper (`#FCFBF8`), thin rules instead of card grids, and WCAG AA+ contrast across all text pairs.
- **Data-driven narrative headline & copy** ([story-narrative.ts](../../src/domain/story-narrative.ts), [story.test.ts](../../src/domain/story.test.ts)): Splits the narrative into a bold headline (`Revenue grew from ₹96.4 L to ₹11.25 Cr`, handling decline, flat revenue, single-year accounts, and empty filings) plus concise supporting sentences without repeating the full company name, and clarifies which years `Revenue growth` compares.
- **Top bar, header, story, figures, and footer** ([TopBar.tsx](../../src/ui/TopBar.tsx), [CompanyHeader.tsx](../../src/ui/CompanyHeader.tsx), [StorySection.tsx](../../src/ui/StorySection.tsx), [Footer.tsx](../../src/ui/Footer.tsx), [download.ts](../../src/ui/download.ts)): Renders the exact company name and note from the file, places the three large figures (`Latest revenue`, `Latest profit`, `Revenue growth`) in the right margin on laptop and a compact 3-column strip on phones, surfaces the four check items in one clearly marked warning list, and wires byte-for-byte JSON downloads from the `?raw` import.
- **Unit and Playwright E2E coverage** ([App.test.tsx](../../src/App.test.tsx), [phase2.spec.ts](../../e2e/phase2.spec.ts), [ci.yml](../../.github/workflows/ci.yml)): Proves byte-identical JSON downloads in both Vitest and Playwright, checks `360px`, `390×844`, and `1440×900` viewports for above-the-fold layout, zero horizontal overflow, and zero serious/critical `@axe-core/playwright` violations, and runs Playwright Chromium in GitHub Actions.

## Most worth reading (10–20 lines)

1. Responsive 2-column spread without duplicate DOM nodes — [src/ui/StorySection.tsx](../../src/ui/StorySection.tsx) (lines 38–55): places the story summary, headline figures, and warning list once in the DOM and uses CSS grid coordinates (`lg:col-start-*`, `lg:row-start-*`) so mobile keeps story → compact figures → check list while laptop shifts figures into the right margin.
2. Headline & comparison sentence templates — [src/domain/story-narrative.ts](../../src/domain/story-narrative.ts) (lines 40–66): branches cleanly on multi-year growth/decline/flat vs. single-year vs. part-first-year incorporation so the copy never misstates which years have accounts.
