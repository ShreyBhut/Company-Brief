# Product spec: a company's story from its filings

## 1. Goal
Companies file forms every year and the raw list is hard to read. Turn one company's filings into a story a business owner understands in a minute, with no instructions.

The page must:
- show what happened to the company, year by year;
- show how revenue and profit changed;
- find the problems hidden in the data and say how each was handled;
- work as well on a phone as on a laptop;
- let the reader download the filings (JSON);
- say something clear when the input is empty, wrong or very long;
- be a public static site.

Design counts as much as code.

## 2. Input
Top level: `{ "note"?: string, "company": string, "filings": Filing[] }`.
Every filing has `id`, `form`, `filed`, `financial_year` (string or null), plus:

| form | other fields |
|---|---|
| Incorporation | `directors[]`, `capital_inr` |
| Accounts | `unit` ("rupees", "lakhs", "crores"), `revenue`, `profit`, `note?` |
| Annual return | `shareholders` |
| Share allotment | `shares`, `raised_inr` |
| Loan registered, Loan repaid | `lender`, `amount_inr` |
| Director joined, Director left | `name` |

An unknown `form` is shown as "Other filing", never dropped.

## 3. Reading the data
- Validate filing by filing. An `Accounts` filing with a readable `id`, `filed` date and `financial_year` but a bad `unit`, `revenue` or `profit` is kept: list its year, leave its figures out of charts and calculations, add a "Please check" finding, and never report that year as having no accounts. Any other unreadable record goes into the invalid-filings list, shown separately with the reason, not as a finding.
- Dates: accept `YYYY-MM-DD` and `DD/MM/YYYY` (Indian order). Reject impossible dates such as 31/02. Never pass a raw string to `new Date()`: `new Date("29/10/2019")` is invalid. Dates are calendar dates with no time zone. Show as `11 Jul 2016`.
- Money: rupees ×1, lakhs ×100,000, crores ×10,000,000. `*_inr` fields are already rupees. Convert with `Math.round` (1124.6 × 100000 gives 112459999.99999999).
- Show 1 crore and up as `₹11.25 Cr`, 1 lakh and up as `₹18.4 L` (up to 2 decimals, trailing zeros dropped), smaller amounts as `₹77,000` (en-IN grouping). Losses read `−₹22.6 L` with the word "loss". Colour is never the only signal.
- A financial year (FY) runs 1 April to 31 March. Accounts and annual returns belong to their `financial_year`. Other events belong to the FY in which they were filed.
- `filed` is the filing date, not the date something happened. Write "filed".

## 4. Findings
```ts
type Finding = {
  kind: string
  group: 'check' | 'handled' | 'context' // "Please check", "Handled for you", "Good to know"
  title: string
  found: string   // what is in the data, with values as filed
  did: string     // what this page did about it
  verify?: string // what a CA should confirm
  filingIds: string[]
  financialYears: string[]
}
```

1. **Duplicate filing** (handled). Records identical after normalising date format and whitespace are counted once. The same ID with different values is a conflict (check): keep both and say so.
2. **Mixed date formats** (handled). Converted to one format.
3. **Mixed units** (handled). All accounts converted to rupees.
4. **Revised accounts** (handled). Several different Accounts filings for one FY, after removing duplicates: use the latest filed, show the earlier one as superseded with the differences, never add them.
5. **Probable unit mistake** (check).
   - For each year, the comparison value is the median revenue in rupees of up to 2 years with accounts before it and 2 after it, excluding itself and any year already flagged. When there is an even number of comparison years, use the geometric mean of the two middle values (the square root of their product) instead of their average, so an upward outlier does not dominate a two-neighbour edge year.
   - While at least 3 unflagged years remain: find the year furthest (as a ratio, above or below) from its comparison value. If the ratio is 20 or less, stop. Otherwise flag it, remove it, and repeat.
   - For a flagged year, read its revenue in each other unit. If exactly one reading is within 3 times of the comparison value, suggest that unit for both revenue and profit. Otherwise flag it with no suggestion.
   - Why one at a time: with only three years, one bad value distorts the medians of the good ones, and flagging everything over 20× at once marks all three.
   - Skip years with zero or negative revenue.
6. **Loan dates** (check). Match registration and repayment by lender and amount. A repayment filed before its registration is flagged, both dates stay as filed, and the loan is not shown as outstanding. A repayment with no registration is also flagged. Filing numbers may be offered as a clue, with the warning that they do not always follow filing dates. Never use them to correct a date.
7. **Missing accounts** (check). Any FY between the first and last accounts with none (excluding years that have an `Accounts` filing whose figures could not be read). Say "No accounts in this file".
8. **Missing annual returns** (check). Same range, one finding listing the years. Leave out a year until 30 November after it has ended. Say "not in this file", never "the company did not file".
9. **Filed later than usual** (context). The first accounts for a FY filed after 30 November following the year end. For FY 2019-20 add: the deadline for annual general meetings was extended to 31 December 2020 because of COVID-19, so this is not necessarily late.
10. **Part first year** (context). Incorporation is later than 1 April of the first accounts year, so that year covers less than 12 months. Do not measure growth from it.
11. Safety rules, which find nothing in the sample: a filing dated before incorporation or after today; accounts filed before the year ended; a director leaving who is not on the board, or joining twice.

12. **Unreadable accounts figures** (check). When an `Accounts` filing has a readable `id`, `filed` date and `financial_year` but an unknown `unit` or non-numeric/non-finite `revenue` or `profit`, keep the year on the timeline, exclude its figures from charts and calculations, and flag it for review.

Never call any year after the latest accounts on file "missing" or "overdue".

## 5. Two views of the numbers
One switch changes the whole page, so no two sections disagree.
- **Likely reading** (`DEFAULT_VIEW`): uses the unit suggested by rule 5. Such values look different (hatched bar, "likely" tag) and always show the filed value beside them. Any headline figure that depends on one says so.
- **As filed**: exactly what was filed. Changes that involve a flagged year say "not comparable" instead of a percentage.

The download is never affected: it is the loaded file, byte for byte.

Why "likely" is the default: shown raw, the chart tells a business owner that revenue fell 99% and recovered in a year, which the margin suggests did not happen. It is labelled wherever it appears, and nothing is overwritten.

## 6. Expected results for the sample (use as tests)
| FY | Revenue | Profit | Margin |
|---|---|---|---|
| 2016-17 | ₹18.4 L | −₹3.1 L | −16.8% |
| 2017-18 | ₹96.4 L | ₹4.1 L | 4.3% |
| 2018-19 | ₹2.15 Cr | ₹18.2 L | 8.5% |
| 2019-20 | ₹1.98 Cr | −₹22.6 L | −11.4% |
| 2020-21 | no accounts | no accounts | |
| 2021-22 (revised) | ₹4.13 Cr | ₹29.8 L | 7.2% |
| 2022-23 | ₹6.38 Cr | ₹54 L | 8.5% |
| 2023-24 (likely) | ₹8.91 Cr, filed as ₹8.91 L | ₹77 L, filed as ₹77,000 | 8.6% |
| 2024-25 | ₹11.25 Cr | ₹1.02 Cr | 9.1% |

- 19 records, 18 after removing one duplicate.
- Latest revenue change: +26% (likely reading); "not comparable" as filed.
- Revenue is 11.7 times that of FY 2017-18, the first full year.
- Revision: revenue +₹10 L, profit −₹1.7 L.
- Exactly 10 findings. Check (4): unit mistake (FY 2023-24), loan dates, missing accounts (FY 2020-21), missing annual returns (6 years). Handled (4): duplicate, date format, units, revision. Context (2): January 2021 filing, part first year.
- FY 2020-21 has no accounts but does show the director change filed on 2 Dec 2020 (one left, one joined: group them).
- Shareholders: 2 (FY 2017-18) to 5 (FY 2022-23). A share allotment (15,000 shares, ₹45 L, filed Feb 2019) is on record. Do not say who bought shares.

## 7. Page
Principles: answer first; every number traces to a filing; never correct silently; calm, records-office look.

**A. Top bar.** "Company story" (no FileSure logo), "Open another file", "Download filings (JSON)" on a compact graphite band.

**B. Company header.** Name, compactly paired with "Incorporated 11 Jul 2016. Latest accounts: FY 2024-25." and the file's `note` as a visible label, continuing the same short graphite band.

**Sticky section navigation.** A slim sticky bar right below the header band with four single-line links: **Story**, **Charts**, **Year by year**, **Findings**. It highlights the active section, works on phones without sideways scroll, and every in-page jump target (including single findings and years) leaves space so it lands below the bar.

**C. The story in a minute.** Open with one large serif headline built from the data (for the sample: `Revenue grew from ₹96.4 L to ₹11.25 Cr`; also handles revenue falling, staying flat, or a single year), without repeating the full company name. Below it in smaller body type: 2 to 3 plain sentences from templates and data (when it began, profit and loss, money raised or borrowed). Put the growth-comparison note under the Revenue growth figure instead of inside the prose. For the sample:
> **Revenue grew from ₹96.4 L to ₹11.25 Cr**
> Set up in July 2016. It made a loss in FY 2016-17 and FY 2019-20, and a profit in every other year on file. It raised ₹45 L by allotting shares and registered ₹1.2 Cr in loans.

Directly under the prose: a single row of three large figures on laptop and tablet (on phones, latest revenue takes its own row above profit and revenue growth side by side) — latest revenue with its change (naming the compared year, and "likely figure" when it applies), latest profit, and revenue growth since the first full year ("Revenue growth", with e.g. `since FY 2017-18, its first full year`). Small trend bars sit under revenue and profit, showing at most the latest 10 years with the first and last year labelled, losses in red, missing years left blank, and likely figures using the same striped pattern as the charts.

Below the figures: "4 things to check" as a compact 2-column grid (1 column on phones) with an icon, short title, year label, and arrow on each item — no underlined links. When more than 4 check findings exist, show at most 4 items followed by "N more to check" linking to Findings.

At 1200×750 (and 1440×900) the header band, sticky bar, headline, prose, all three figures with trend bars, and check grid are visible without scrolling. At 390×844 the headline and opening story sentences are visible without scrolling.

**D. Revenue and profit.** Two charts sharing the same year columns: revenue bars from zero, and profit or loss bars around a zero line. No dual axis. The view switch. An empty year keeps its place, labelled "No accounts". The suspect bar is hatched; the revised year is marked. Click, tap or Enter on a bar opens the filing. Under 1024px each chart becomes horizontal rows with every value printed. Offer "View as table".

**E. Year by year.** Oldest first, a vertical timeline with a continuous rail and a node per year (solid graphite for accounts, accent for revised, hatched for likely unit, dashed hollow ring for missing accounts) from incorporation to the latest year with any filing, including empty ones. No underlined links: each event, accounts filing, superseded filing, and annual return is a clickable row with an icon per event type, hover colour, and small arrow. Grouped director changes list each director as a clickable row under the shared filing date. Markers appear as small tinted tags. Revenue and profit sit side by side with up or down arrows, change wording, and margin. Missing years are visibly empty inside a dashed block.

**F. What we found in the data.** The three groups. Each item shows title, what we found, what we did, what to verify, and "View filing".

**G. Footer.** Download original JSON; download cleaned data and findings (JSON); for the sample, "Made-up data. A take-home project, not an official FileSure record."; source code link.

**Filing viewer.** A `<dialog>`: side panel on laptop, bottom sheet on phone. Fields as filed, then converted values. Esc and backdrop close it, and focus returns to what opened it.

## 8. Look
Design our own calm, confident look, like a well-made annual report — do not imitate filesure.in. Put the top bar and company header on a short graphite band with white text, place the slim sticky section nav right below it, and keep the rest of the page on crisp white with cool neutral rules so profit green, loss red, and warning amber stand out clearly. The story opens with a large serif headline followed by concise body prose, a 3-figure row with mini trend bars beneath it, and a compact warning grid for things to check. Use spacing, type size, subtle tinted rows, and thin rules to show what matters, not heavy shadows or loud boxes. Palette (all text pairs WCAG AA accessible):
- header band: graphite `#23272E` with `#FFFFFF` primary text and `#DCE0E7` secondary text
- body: ink `#1B1F24`, muted `#57606A`, surface `#FFFFFF`, wash `#F4F5F7`, line `#E1E4E8`
- accent `#1B49C8`, profit `#0F7653`, loss `#B42318`, warning `#9A3C06` on `#FFF8E6`
- Source Serif 4 (self-hosted) for the company name and story headline; Inter (self-hosted) for everything else; `tabular-nums` for figures

The one memorable idea is the **year column**: the charts and the vertical timeline are organised around the same years, so a gap or a doubtful year is impossible to miss. Keep everything else quiet.
- 4px spacing scale, one corner radius, thin rules instead of shadows, content width about 1040px, text left aligned
- No gradients, no heavy shadows, no grid of identical rounded cards, no generic dashboard cards, no all-caps labels above headings, no emoji, no scroll-in animations
- Body text at least 16px on phones, tap targets at least 44px, no sideways scroll at 360px
- Light theme only; subtle motion only in response to the reader; none under `prefers-reduced-motion`
- Plain words for a business owner. Explain an accounting term where it first appears. Never accuse the company of anything.

```
Laptop (1200x750 / 1440px)                 Phone (360-390px)
========================================== ==================================
[Company story]      [Open] [Download]     [Company story]   [Open] [Download]
Name (serif, white on short graphite)      Name (serif, white on graphite)
Incorporated…  Latest accounts…  Note      Incorporated…  Note
------------------------------------------ ----------------------------------
[Story] [Charts] [Year by year] [Findings] [Story] [Charts] [Year by year] [Findings]
------------------------------------------ ----------------------------------
Story headline (serif)                     Story headline (serif)
Story prose (3 short sentences)            Story prose (3 short sentences)
------------------------------------------ ----------------------------------
Latest rev | Latest profit | Rev growth    Latest revenue + mini trend bars
[trend]    | [trend]       | since FY…     Profit + [trend] | Rev growth
------------------------------------------ ----------------------------------
[Check 1   FY…] [Check 2   FY…]            [Check 1   FY…]
[Check 3   FY…] [Check 4   FY…]            [Check 2   FY…] (up to 4)
[ Revenue: one column per year ]           FY  ▇▇▇▇▇  ₹value
[ Profit:  same columns, zero line ]       (rows, one per year)
• FY 2016-17 [tag] | events -> | rev prof  • FY 2016-17 [tag]
◦ FY 2020-21 (dashed empty)    | missing     events ->  |  rev | prof
What we found                              What we found
```

## 9. Other files and bad input
The sample loads by default. "Open another file" accepts drag and drop, a file picker or pasted JSON. It is read only in the browser; say "Your file stays on this device". The same dialog has "Try a problem file" buttons so each state can be seen in one click.

| Input | What the reader sees |
|---|---|
| empty file or blank paste | "This file is empty", with a button to load the sample |
| not JSON | "This isn't valid JSON", with the parser's message |
| JSON of the wrong shape | what was expected, with a tiny example |
| `filings: []` | the company name and "No filings yet" |
| some bad records | the story, plus "N filings couldn't be read" with reasons (shown separately, not as findings) |
| no Accounts filings | the timeline; a sentence in place of the charts |
| unknown unit or non-number revenue or profit | the year listed (never marked as no accounts), left out of charts and calculations, flagged as a finding |
| one year only | story and charts still read correctly |
| 5,000 filings or 40 years | stays responsive; long lists collapsed; charts scroll inside their own box |
| 200-character names | wrap without overflowing |
| over 5 MB | refused, stating the size and the limit |

A failed load keeps a way back to the sample. A React error boundary shows a message instead of a blank page. Never use `dangerouslySetInnerHTML` with file content. Announce errors to screen readers.

## 10. Quality bar
- Unit tests for every rule, the sample's expected results, the neighbouring-year trap and the three-year trap.
- End-to-end tests at 360px and 1440px: headline figures, view switch, byte-identical download, no sideways scroll, every state in section 9, no serious or critical axe (accessibility) issues.
- Lighthouse on mobile: 95 or more for performance, accessibility and best practices.
- GitHub Actions runs the checks on every push and pull request.
- `vercel.json` sets security headers, including a Content Security Policy that still lets the app work.
- README: what it is, live link, phone and laptop screenshots, how each data problem is handled, architecture diagram, how to run it, what was left out and why.

## Out of scope
Backend, login, database, dark theme, PDF export, comparing companies.
