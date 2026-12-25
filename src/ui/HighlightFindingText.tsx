import { Fragment } from 'react'

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const BASE_TOKEN_SOURCE =
  '(?:[+\\-−]?₹[\\d,]+(?:\\.\\d+)?(?:\\s?(?:Cr|L))?|\\d+(?:\\.\\d+)?×|FY\\s\\d{4}-\\d{2})'

export function HighlightFindingText({
  text,
  filingIds = [],
  tone = 'neutral',
}: {
  text: string
  filingIds?: readonly string[]
  tone?: 'neutral' | 'warning'
}) {
  const validIds = [...new Set(filingIds)]
    .filter((id) => id.trim().length >= 2)
    .sort((a, b) => b.length - a.length)
  const idSet = new Set(validIds)

  const idSource =
    validIds.length > 0
      ? `(?:(?<![A-Za-z0-9_-])(?:${validIds.map(escapeRegExp).join('|')})(?![A-Za-z0-9_-]))|`
      : ''
  const matcher = new RegExp(`(${idSource}${BASE_TOKEN_SOURCE})`, 'g')
  const parts = text.split(matcher)

  if (parts.length <= 1) return text

  const chipClass =
    tone === 'warning'
      ? 'rounded-[3px] bg-surface/85 px-1 font-mono text-[13px] font-medium whitespace-nowrap text-warning-ink'
      : 'rounded-[3px] bg-wash px-1 font-mono text-[13px] font-medium whitespace-nowrap text-ink'
  const numberClass =
    tone === 'warning'
      ? 'tabular-nums font-semibold whitespace-nowrap text-warning-ink'
      : 'tabular-nums font-semibold whitespace-nowrap text-ink'

  return (
    <>
      {parts.map((part, index) => {
        if (!part) return null
        if (idSet.has(part)) {
          return (
            <span key={`${index}-${part}`} className={chipClass}>
              {part}
            </span>
          )
        }
        if (part.startsWith('FY ')) {
          return (
            <span key={`${index}-${part}`} className="whitespace-nowrap">
              {part}
            </span>
          )
        }
        if (part.includes('₹') || (part.endsWith('×') && /^\d/.test(part))) {
          return (
            <strong key={`${index}-${part}`} className={numberClass}>
              {part}
            </strong>
          )
        }
        return <Fragment key={`${index}-${part}`}>{part}</Fragment>
      })}
    </>
  )
}
