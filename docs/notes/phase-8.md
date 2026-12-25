# Phase 8 notes

What changed and why:

- **Graphite neutral palette:** Switched the header band and body neutrals from deep navy / warm off-white to **Graphite** (`#23272e` header, `#dce0e7` header muted, `#1b1f24` ink, `#57606a` muted, `#ffffff` surface, `#f4f5f7` wash, `#e1e4e8` line). Keeping all chrome and backgrounds strictly neutral stops them from competing with profit green (`#0f7653`), loss red (`#b42318`), warning amber (`#9a3c06` on `#fff8e6`), and link accent blue (`#1b49c8`).
- **Matched supporting surfaces:** Updated the revenue hatch stripes (`src/ui/chartStyles.ts`), dialog backdrop (`src/index.css`), browser `theme-color` (`index.html`), and `public/favicon.svg` to match Graphite.
- **Docs & screenshots:** Updated `docs/SPEC.md` sections 7 and 8 to record the Graphite palette, refreshed `docs/screenshots/laptop-1440.png` and `docs/screenshots/phone-390.png`, and updated the screenshot alt text in `README.md`.

## 10–20 lines worth understanding

- `src/index.css` (lines 7–16): single `@theme` block controlling the Graphite header and neutral body palette.
- `src/ui/chartStyles.ts` (lines 5–8): matching the striped likely-figure revenue bar to `#23272e` and `#d8dce3` so both charts and headline mini trend bars stay consistent.
