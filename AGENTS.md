# Rules for this repository

## What we are building
A one-page web app that turns a company's filings (a JSON file) into a story a business owner understands in a minute. Readers are business owners, chartered accountants (CAs) and lawyers. Quality bar: it could go live on filesure.in tomorrow.

The owner, Shrey, must be able to explain any part and change it live on a call. Choose simple, readable code over clever code.

The product spec is `docs/SPEC.md`. Read all of it before planning. If the spec looks wrong, or a request conflicts with it, say so and ask. Never choose silently.

## How to work
1. One phase at a time. Do what the current prompt asks and nothing from later phases.
2. Plan first: files to create or change, approach, how you will verify, the commits you expect to make. Wait for approval before editing.
3. Never say something works unless you ran it. Show the command and its result. For UI, open it in the browser and look.
4. Library versions may be newer than your training data. Check the installed package or its official docs before using an API. Never downgrade to make old habits work.
5. Before adding a dependency, say what it is, why it is needed and what you would do without it.
6. Never invent data. Every number and statement in the UI comes from the input file, or is a plain explanation of a rule.
7. For a bug: reproduce it, state the root cause, write a failing test, fix it. Change nothing unrelated.
8. Never weaken, skip or delete a test to make it pass. If a test looks wrong, say why and ask.

## Stack
- Vite + React + TypeScript from the official `react-ts` template, with `"strict": true` written out
- Tailwind CSS v4 through `@tailwindcss/vite`; design tokens in `@theme`; no `tailwind.config.js`
- Zod v4 to validate input
- Oxlint (plugins: react, typescript, jsx-a11y, vitest) and Prettier. Do NOT add ESLint or typescript-eslint: typescript-eslint does not support TypeScript 7.
- Vitest and Testing Library; Playwright with @axe-core/playwright
- lucide-react for icons. Charts are our own components: no chart library.
- Native `<dialog>`, `<details>` and radio inputs before any UI kit
- Fonts self-hosted (Fontsource). No backend, no analytics, no network requests with user data.
- Node 24 LTS (minimum 22.12)

## Architecture
```
src/data/filings.json   sample file, byte for byte as received
src/domain/             pure TypeScript: no React, no DOM, no clock
  schema.ts parse.ts dates.ts money.ts normalize.ts
  checks/               one rule per file: (context) => Finding[]
  story.ts              builds the CompanyStory view model
src/ui/                 React components. They render a CompanyStory and calculate nothing.
```
Pipeline: file text → parse → normalize → checks → buildStory(view, today) → render.

- Raw input is never changed. Every normalized filing keeps a `raw` reference.
- Money is stored as whole rupees.
- Checks are general. Never branch on a record ID, company name or sample value. A small table of official deadline extensions, keyed by financial year, is allowed.
- "Today" is passed in as an argument.
- The default view is one constant, `DEFAULT_VIEW`.
- Files stay under about 200 lines. No `any`, no `@ts-ignore`.

## The sample file must never change
- SHA-256 of `src/data/filings.json`: `ba2e47f2f4185975d3f34483f1397baf8e0a6db06c57d84d1baddd862dadff1c`
- A unit test checks this hash.
- List the file in `.prettierignore`, and `src/data/filings.json -text` in `.gitattributes`.
- Load it with a `?raw` import so the download is the original text.

## npm scripts
- `dev`, `build`, `preview`
- `check` = format check, lint, type check, unit tests
- `e2e` = Playwright
- `report` = print the story and findings for a filings file in the terminal
- `save-chats` = copy this project's Antigravity transcripts into `ai-chats/`

## Git
- Start every phase from an up-to-date `main`. If the previous pull request is not merged, stop and tell Shrey.
- One branch per phase, such as `phase-1-data-engine`. After the first commit, never commit directly to `main`.
- Commit after each small working step with Conventional Commits (`feat`, `fix`, `test`, `refactor`, `style`, `docs`, `chore`, `ci`), one logical change each. Push after every commit. Never save it all for one commit at the end.
- `npm run check` passes before every commit (once it exists).
- Stage files by name and read `git diff --staged` before committing.
- Never force-push, rewrite history, change commit dates, or commit secrets, `node_modules`, `dist` or the assignment text.

## Definition of done (every phase)
1. `npm run check` and `npm run build` pass, and `npm run e2e` once it exists.
2. `docs/notes/phase-N.md` says in plain English what was built and why, and points to the 10 to 20 lines most worth understanding.
3. Run `npm run save-chats`. Search the copies for tokens and keys; if you find one, stop and tell Shrey. Commit `ai-chats/`.
4. Everything is pushed and a pull request is open: what changed, how to test it, and phone and laptop screenshots if the UI changed. Do not merge it.
5. End with: what Shrey should test by hand, anything you are unsure of, and anything you did not do.
