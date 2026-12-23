import { readFileSync } from 'node:fs'

function cleanUserPrompt(content) {
  const match = content.match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/)
  if (match) return match[1].trim()
  return content
    .replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/g, '')
    .replace(/<USER_SETTINGS_CHANGE>[\s\S]*?<\/USER_SETTINGS_CHANGE>/g, '')
    .trim()
}

export function extractTurns(jsonlPath) {
  const raw = readFileSync(jsonlPath, 'utf8')
  const turns = []
  let parseErrors = 0
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue
    let entry
    try {
      entry = JSON.parse(line)
    } catch {
      parseErrors += 1
      continue
    }
    if (entry.type === 'USER_INPUT' && typeof entry.content === 'string') {
      const text = cleanUserPrompt(entry.content)
      if (text) turns.push({ role: 'User', time: entry.created_at ?? '', text })
    } else if (
      entry.source === 'MODEL' &&
      entry.type === 'PLANNER_RESPONSE' &&
      typeof entry.content === 'string' &&
      entry.content.trim()
    ) {
      turns.push({
        role: 'Assistant',
        time: entry.created_at ?? '',
        text: entry.content.trim(),
      })
    }
  }
  return { turns, parseErrors }
}

export function formatChatMarkdown(appDir, conv, turns, rawFiles) {
  const rawLinks = rawFiles
    .map((f) => `\`ai-chats/raw/${conv.conversation_id}/${f}\``)
    .join(', ')
  const lines = [
    `# ${conv.title || conv.conversation_id}`,
    '',
    `- Conversation ID: \`${conv.conversation_id}\``,
    `- Antigravity root: \`~/.gemini/${appDir}\``,
    `- Last modified: ${conv.last_modified_time || 'unknown'}`,
    `- Raw transcripts: ${rawLinks}`,
    '',
  ]
  for (const turn of turns) {
    const stamp = turn.time ? ` (${turn.time})` : ''
    lines.push(`## ${turn.role}${stamp}`, '', turn.text, '')
  }
  return lines.join('\n')
}
