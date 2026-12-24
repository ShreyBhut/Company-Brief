export function downloadJson(jsonText: string, filename: string): void {
  const blob = new Blob([jsonText], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function downloadRawJson(
  rawText: string,
  filename = 'filings.json',
): void {
  downloadJson(rawText, filename)
}
