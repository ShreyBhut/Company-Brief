# Phase 0 notes: project foundation

## What was built and why

Phase 0 sets up the repository, strict TypeScript tooling, sample-data protection, CI checks, and chat archiving before any domain logic or UI features are built:

- **Git foundation & line-ending protection**: Initialized `main` with [AGENTS.md](../../AGENTS.md), [docs/SPEC.md](../SPEC.md), [README.md](../../README.md), [.gitignore](../../.gitignore), and [.gitattributes](../../.gitattributes). Because Windows has `core.autocrlf=true`, `.gitattributes` enforces LF on text files and `-text` (no line-ending conversion) on `src/data/filings.json` and `ai-chats/raw/**`.
- **Vite + React + TypeScript scaffold & stack**: Scaffolded the official Vite `react-ts` template in a temporary directory and copied it in without touching repository docs or history. Configured Tailwind CSS v4 (`@tailwindcss/vite`), self-hosted Inter (`@fontsource-variable/inter`), Zod v4, Lucide icons, Oxlint (`react`, `typescript`, `jsx-a11y`, `vitest`), Prettier, Vitest + Testing Library, and Playwright packages (`e2e` and `report` scripts are Phase 0 placeholders).
- **Explicit strict TypeScript**: Enabled `"strict": true` explicitly across [tsconfig.app.json](../../tsconfig.app.json), [tsconfig.node.json](../../tsconfig.node.json), and [tsconfig.test.json](../../tsconfig.test.json), keeping Node types isolated to tests.
- **Sample file protection**: Moved `filings.json` byte-for-byte to [src/data/filings.json](../../src/data/filings.json), added it to [.prettierignore](../../.prettierignore), and added [src/data/filings.test.ts](../../src/data/filings.test.ts) to assert its exact SHA-256 hash both on disk and through Vite's `?raw` import.
- **CI workflow**: Added [.github/workflows/ci.yml](../../.github/workflows/ci.yml) to run `npm ci`, `npm run check`, and `npm run build` on Node 24 for every push and pull request.
- **Antigravity chat export**: Added [scripts/save-ai-chats.mjs](../../scripts/save-ai-chats.mjs) and [scripts/chat-format.mjs](../../scripts/chat-format.mjs) (`npm run save-chats`) to look up only conversations linked to this repository in `~/.gemini/antigravity/conversation_summaries.db` and `~/.gemini/config/projects/`, copy raw JSONL transcripts unedited to `ai-chats/raw/`, and generate readable Markdown in `ai-chats/`.

## Most worth reading (10–20 lines)

1. Sample integrity test — [src/data/filings.test.ts](../../src/data/filings.test.ts) (lines 11–27): verifies that neither disk edits nor Vite's `?raw` loader alter a single byte of the sample filings file.
2. Project-scoped chat matching — [scripts/save-ai-chats.mjs](../../scripts/save-ai-chats.mjs) (lines 62–99): queries `conversation_summaries.db` read-only via `node:sqlite`, matches only conversations matching this workspace URI or project ID (plus child subagents), and skips unrelated projects.
