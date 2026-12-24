import { useCallback, useEffect, useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import sampleRaw from './data/filings.json?raw'
import {
  DEFAULT_VIEW,
  analyzeFilings,
  formatCleanedExportJson,
  type ParsedFiling,
  type StoryView,
} from './domain/index.ts'
import { ChartsSection } from './ui/ChartsSection.tsx'
import { CompanyHeader } from './ui/CompanyHeader.tsx'
import { FilingViewerDialog } from './ui/FilingViewerDialog.tsx'
import { FindingsSection } from './ui/FindingsSection.tsx'
import { Footer } from './ui/Footer.tsx'
import { LedgerSection } from './ui/LedgerSection.tsx'
import { StorySection } from './ui/StorySection.tsx'
import { TopBar } from './ui/TopBar.tsx'
import { downloadJson, downloadRawJson } from './ui/download.ts'

const FIXED_TODAY = '2026-12-24'

export function App() {
  const [view, setView] = useState<StoryView>(DEFAULT_VIEW)
  const [selectedFilingKey, setSelectedFilingKey] = useState<{
    id: string
    index?: number
  } | null>(null)
  const [openFindingIds, setOpenFindingIds] = useState<Set<string>>(
    () => new Set(),
  )

  const result = useMemo(
    () => analyzeFilings(sampleRaw, view, FIXED_TODAY),
    [view],
  )

  const selectedFiling: ParsedFiling | null = useMemo(() => {
    if (!result.ok || !selectedFilingKey) return null
    if (selectedFilingKey.index !== undefined) {
      const exact = result.story.filings.find(
        (f) =>
          f.id === selectedFilingKey.id && f.index === selectedFilingKey.index,
      )
      if (exact) return exact
    }
    return (
      result.story.filings.find((f) => f.id === selectedFilingKey.id) ?? null
    )
  }, [result, selectedFilingKey])

  const handleSelectFiling = useCallback(
    (filingId: string, filingIndex?: number) => {
      setSelectedFilingKey({ id: filingId, index: filingIndex })
    },
    [],
  )

  const handleToggleFinding = useCallback(
    (findingId: string, isOpen: boolean) => {
      setOpenFindingIds((prev) => {
        const has = prev.has(findingId)
        if (has === isOpen) return prev
        const next = new Set(prev)
        if (isOpen) next.add(findingId)
        else next.delete(findingId)
        return next
      })
    },
    [],
  )

  const handleJumpToFinding = useCallback((findingId: string) => {
    flushSync(() => {
      setOpenFindingIds((prev) => {
        if (prev.has(findingId)) return prev
        const next = new Set(prev)
        next.add(findingId)
        return next
      })
    })
    const target = document.getElementById(findingId)
    if (!target) return
    window.history.replaceState(null, '', `#${findingId}`)
    target.scrollIntoView({ block: 'start' })
    const summary =
      target.tagName === 'DETAILS' ? target.querySelector('summary') : null
    if (summary instanceof HTMLElement) {
      summary.focus({ preventScroll: true })
    } else {
      target.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace(/^#/, '')
      if (hash.startsWith('finding-')) {
        setOpenFindingIds((prev) => {
          if (prev.has(hash)) return prev
          const next = new Set(prev)
          next.add(hash)
          return next
        })
      }
    }
    syncHash()
    window.addEventListener('hashchange', syncHash)
    return () => window.removeEventListener('hashchange', syncHash)
  }, [])

  if (!result.ok) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-semibold">Company story</h1>
        <p className="mt-2 text-loss">{result.error.message}</p>
      </main>
    )
  }

  const { story } = result
  const handleDownloadRaw = () => downloadRawJson(sampleRaw)
  const handleDownloadCleaned = () =>
    downloadJson(
      formatCleanedExportJson(story),
      `company-brief-cleaned-${story.view}.json`,
    )

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <header className="bg-navy text-white">
        <TopBar onDownloadRaw={handleDownloadRaw} />
        <CompanyHeader
          company={story.company}
          incorporatedDisplay={story.incorporatedDisplay}
          latestAccountsFy={story.latestAccountsFy}
          note={story.note}
        />
      </header>

      <main className="flex-1">
        <StorySection story={story} onJumpToFinding={handleJumpToFinding} />
        <ChartsSection
          story={story}
          view={view}
          onChangeView={setView}
          onSelectFiling={handleSelectFiling}
          onJumpToFinding={handleJumpToFinding}
        />
        <LedgerSection
          story={story}
          onSelectFiling={handleSelectFiling}
          onJumpToFinding={handleJumpToFinding}
        />
        <FindingsSection
          story={story}
          openFindingIds={openFindingIds}
          onToggleFinding={handleToggleFinding}
          onSelectFiling={handleSelectFiling}
        />
      </main>

      <Footer
        isSample
        onDownloadRaw={handleDownloadRaw}
        onDownloadCleaned={handleDownloadCleaned}
      />

      <FilingViewerDialog
        filing={selectedFiling}
        story={story}
        onClose={() => setSelectedFilingKey(null)}
        onJumpToFinding={handleJumpToFinding}
      />
    </div>
  )
}

export default App
