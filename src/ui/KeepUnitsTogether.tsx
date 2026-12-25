import { Fragment, type ReactNode } from 'react'

const UNIT_PATTERN =
  /(−?₹[\d,]+(?:\.\d+)?(?:\s(?:Cr|L))?|FY\s\d{4}-\d{2}|\b\d{4}-\d{2}\b)/g

export function KeepUnitsTogether({ text }: { text: string }): ReactNode {
  const parts = text.split(UNIT_PATTERN)
  if (parts.length <= 1) return text

  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return (
        <span key={`${index}-${part}`} className="whitespace-nowrap">
          {part}
        </span>
      )
    }
    return <Fragment key={`${index}-${part}`}>{part}</Fragment>
  })
}
