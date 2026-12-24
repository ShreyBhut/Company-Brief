export function downloadRawJson(
  rawText: string,
  filename = 'filings.json',
): void {
  const blob = new Blob([rawText], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
