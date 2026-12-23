import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { extractTurns, formatChatMarkdown } from './chat-format.mjs'

const GEMINI_DIR = join(homedir(), '.gemini')
const APP_DIRS = ['antigravity', 'antigravity-ide']
const OUT_DIR = resolve('ai-chats')
const RAW_DIR = join(OUT_DIR, 'raw')

function normalizeFsPath(input) {
  const resolved = resolve(input)
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

function uriToNormalizedPath(uri) {
  try {
    const parsed = new URL(uri)
    if (parsed.protocol !== 'file:') return null
    let pathname = decodeURIComponent(parsed.pathname)
    if (process.platform === 'win32' && /^\/[a-zA-Z]:/.test(pathname)) {
      pathname = pathname.slice(1)
    }
    return normalizeFsPath(pathname)
  } catch {
    return null
  }
}

function findMatchingProjectIds(repoPath) {
  const ids = new Set()
  const projectsDir = join(GEMINI_DIR, 'config', 'projects')
  if (!existsSync(projectsDir)) return ids
  for (const file of readdirSync(projectsDir)) {
    if (!file.endsWith('.json')) continue
    try {
      const data = JSON.parse(readFileSync(join(projectsDir, file), 'utf8'))
      const resources = data?.projectResources?.resources ?? []
      const matches = resources.some(
        (res) => uriToNormalizedPath(res?.folderUri) === repoPath,
      )
      if (matches && typeof data?.id === 'string') ids.add(data.id)
    } catch {
      // Ignore unreadable project descriptor files.
    }
  }
  return ids
}

function parseWorkspaceUris(raw) {
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((x) => typeof x === 'string')
      : []
  } catch {
    return []
  }
}

async function queryProjectConversations(appDir, repoPath, projectIds) {
  const dbPath = join(GEMINI_DIR, appDir, 'conversation_summaries.db')
  if (!existsSync(dbPath)) return { foundDb: false, rows: [] }
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(dbPath, { readOnly: true })
  try {
    const sql = `SELECT conversation_id, title, workspace_uris, project_id,
      parent_conversation_id, last_modified_time
      FROM conversation_summaries ORDER BY last_modified_time ASC`
    const all = db.prepare(sql).all()
    const matchedIds = new Set()
    for (const row of all) {
      const uriMatch = parseWorkspaceUris(row.workspace_uris).some(
        (u) => uriToNormalizedPath(u) === repoPath,
      )
      if (uriMatch || projectIds.has(row.project_id)) {
        matchedIds.add(row.conversation_id)
      }
    }
    let added = true
    while (added) {
      added = false
      for (const row of all) {
        if (
          !matchedIds.has(row.conversation_id) &&
          matchedIds.has(row.parent_conversation_id)
        ) {
          matchedIds.add(row.conversation_id)
          added = true
        }
      }
    }
    return {
      foundDb: true,
      rows: all.filter((r) => matchedIds.has(r.conversation_id)),
    }
  } finally {
    db.close()
  }
}

function printManualFallback(reason) {
  console.error(`\nWarning: ${reason}`)
  console.error('Manual export fallback:')
  console.error(
    '1. Open the conversation in Antigravity and copy/export it manually.',
  )
  console.error(
    '2. Or copy ~/.gemini/antigravity/brain/<id>/.system_generated/logs/transcript_full.jsonl into ai-chats/raw/.',
  )
}

async function exportAppConversations(appDir, repoPath, projectIds) {
  let result
  try {
    result = await queryProjectConversations(appDir, repoPath, projectIds)
  } catch (error) {
    printManualFallback(
      `Could not read ${appDir}/conversation_summaries.db: ${error.message}`,
    )
    return { exported: 0, hadIssue: true }
  }
  if (!result.foundDb) return { exported: 0, hadIssue: false }
  console.log(
    `Found ${result.rows.length} conversation(s) in ~/.gemini/${appDir}`,
  )
  let exported = 0
  let hadIssue = false
  for (const conv of result.rows) {
    const id = conv.conversation_id
    const logsDir = join(
      GEMINI_DIR,
      appDir,
      'brain',
      id,
      '.system_generated',
      'logs',
    )
    const rawFiles = ['transcript_full.jsonl', 'transcript.jsonl'].filter((f) =>
      existsSync(join(logsDir, f)),
    )
    if (rawFiles.length === 0) {
      hadIssue = true
      printManualFallback(`No transcript JSONL found for ${id}`)
      continue
    }
    const destRaw = join(RAW_DIR, id)
    mkdirSync(destRaw, { recursive: true })
    for (const file of rawFiles) {
      copyFileSync(join(logsDir, file), join(destRaw, file))
    }
    const { turns, parseErrors } = extractTurns(join(logsDir, rawFiles[0]))
    if (parseErrors > 0 || turns.length === 0) {
      hadIssue = true
      printManualFallback(
        `Transcript ${rawFiles[0]} for ${id} had ${parseErrors} parse error(s) and ${turns.length} turn(s)`,
      )
    }
    mkdirSync(OUT_DIR, { recursive: true })
    writeFileSync(
      join(OUT_DIR, `${id}.md`),
      formatChatMarkdown(appDir, conv, turns, rawFiles),
      'utf8',
    )
    exported += 1
    console.log(`Exported ${id} (${turns.length} turns) -> ai-chats/${id}.md`)
  }
  return { exported, hadIssue }
}

async function main() {
  const repoPath = normalizeFsPath(process.cwd())
  const projectIds = findMatchingProjectIds(repoPath)
  console.log(`Repo: ${resolve(process.cwd())}`)
  console.log(`Matched project IDs: ${[...projectIds].join(', ') || '(none)'}`)
  let total = 0
  let anyIssue = false
  for (const appDir of APP_DIRS) {
    const res = await exportAppConversations(appDir, repoPath, projectIds)
    total += res.exported
    anyIssue = anyIssue || res.hadIssue
  }
  if (total === 0 && !anyIssue) {
    printManualFallback(
      'No conversations matched this project under ~/.gemini/',
    )
    process.exitCode = 1
  }
}

await main()
