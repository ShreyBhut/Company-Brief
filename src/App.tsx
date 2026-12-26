import { useCallback, useEffect, useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import sampleRaw from './data/filings.json?raw'
import {
  DEFAULT_VIEW,
  analyzeFilings,
  checkFileSize,
  formatCleanedExportJson,
  type ParseError,
  type ParsedFiling,
  type StoryView,
} from './domain/index.ts'
import { ChartsSection } from './ui/ChartsSection.tsx'
import { CompanyHeader } from './ui/CompanyHeader.tsx'
import { ErrorBoundary } from './ui/ErrorBoundary.tsx'
import { FilingViewerDialog } from './ui/FilingViewerDialog.tsx'
import { FindingsSection } from './ui/FindingsSection.tsx'
import { Footer } from './ui/Footer.tsx'
import { InvalidFilingsSection } from './ui/InvalidFilingsSection.tsx'
import { LedgerSection } from './ui/LedgerSection.tsx'
import { LoadErrorView } from './ui/LoadErrorView.tsx'
import { NoFilingsView } from './ui/NoFilingsView.tsx'
import { OpenFileDialog } from './ui/OpenFileDialog.tsx'
import { SectionNav, type SectionId } from './ui/SectionNav.tsx'
import { StorySection } from './ui/StorySection.tsx'
import { downloadJson, downloadRawJson } from './ui/download.ts'

function getLocalTodayIso(): string {
  const now = new Date()
  const year = String(now.getFullYear()).padStart(4, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

type LoadedSource = {
  rawText: string
  originalFile: File | null
  filename: string
  isSample: boolean
}

const SAMPLE_SOURCE: LoadedSource = {
  rawText: sampleRaw,
  originalFile: null,
  filename: 'filings.json',
  isSample: true,
}

function focusTarget(elementId: string): void {
  const target = document.getElementById(elementId)
  if (!target) return
  window.history.replaceState(null, '', `#${elementId}`)
  target.scrollIntoView({ block: 'start' })
  const summary =
    target.tagName === 'DETAILS' ? target.querySelector('summary') : null
  if (summary instanceof HTMLElement) {
    summary.focus({ preventScroll: true })
  } else {
    target.focus({ preventScroll: true })
  }
}

function AppContent({ today }: { today?: string }) {
  const activeToday = today ?? getLocalTodayIso()
  const [source, setSource] = useState<LoadedSource>(SAMPLE_SOURCE)
  const [directError, setDirectError] = useState<{
    error: ParseError
    filename: string
  } | null>(null)
  const [view, setView] = useState<StoryView>(DEFAULT_VIEW)
  const [openFileOpen, setOpenFileOpen] = useState(false)
  const [selectedFilingKey, setSelectedFilingKey] = useState<{
    id: string
    index?: number
  } | null>(null)
  const [openFindingIds, setOpenFindingIds] = useState<Set<string>>(
    () => new Set(),
  )
  const [collapsedCheckIds, setCollapsedCheckIds] = useState<Set<string>>(
    () => new Set(),
  )
  const [showAllYears, setShowAllYears] = useState(false)
  const [invalidListOpen, setInvalidListOpen] = useState(true)
  const [statusMessage, setStatusMessage] = useState('')

  const result = useMemo(() => {
    if (directError) {
      return { ok: false as const, error: directError.error }
    }
    return analyzeFilings(source.rawText, view, activeToday)
  }, [directError, source.rawText, view, activeToday])

  const resetUiForNewSource = useCallback((invalidCount: number) => {
    setView(DEFAULT_VIEW)
    setSelectedFilingKey(null)
    setOpenFindingIds(new Set())
    setCollapsedCheckIds(new Set())
    setShowAllYears(false)
    setInvalidListOpen(invalidCount <= 10)
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname)
    }
  }, [])

  const applyLoadedSource = useCallback(
    (next: LoadedSource) => {
      const checked = analyzeFilings(next.rawText, DEFAULT_VIEW, activeToday)
      const invalidCount = checked.ok ? checked.story.invalidFilings.length : 0
      setDirectError(null)
      setSource(next)
      resetUiForNewSource(invalidCount)
      if (checked.ok) {
        const recordWord =
          checked.story.totalRecords === 1 ? 'filing' : 'filings'
        setStatusMessage(
          `Loaded ${checked.story.company} with ${checked.story.totalRecords.toLocaleString('en-IN')} ${recordWord}.`,
        )
      } else {
        setStatusMessage('')
      }
    },
    [activeToday, resetUiForNewSource],
  )

  const handleLoadText = useCallback(
    (rawText: string, filename: string, isSample = false) => {
      applyLoadedSource({ rawText, originalFile: null, filename, isSample })
    },
    [applyLoadedSource],
  )

  const handleLoadFile = useCallback(
    (file: File) => {
      const filename = file.name || 'filings.json'
      const sizeError = checkFileSize(file.size)
      if (sizeError) {
        setDirectError({ error: sizeError, filename })
        resetUiForNewSource(0)
        setStatusMessage('')
        return
      }
      void file
        .text()
        .then((rawText) => {
          applyLoadedSource({
            rawText,
            originalFile: file,
            filename,
            isSample: false,
          })
        })
        .catch(() => {
          setDirectError({
            error: { kind: 'empty', message: 'This file is empty' },
            filename,
          })
          setStatusMessage('')
        })
    },
    [applyLoadedSource, resetUiForNewSource],
  )

  const handleLoadSample = useCallback(() => {
    applyLoadedSource(SAMPLE_SOURCE)
    setStatusMessage('Loaded sample company.')
  }, [applyLoadedSource])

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
        if (prev.has(findingId) === isOpen) return prev
        const next = new Set(prev)
        if (isOpen) next.add(findingId)
        else next.delete(findingId)
        return next
      })
      setCollapsedCheckIds((prev) => {
        const isCollapsed = prev.has(findingId)
        if (isCollapsed === !isOpen) return prev
        const next = new Set(prev)
        if (isOpen) next.delete(findingId)
        else next.add(findingId)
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
      setCollapsedCheckIds((prev) => {
        if (!prev.has(findingId)) return prev
        const next = new Set(prev)
        next.delete(findingId)
        return next
      })
    })
    focusTarget(findingId)
  }, [])

  const handleJumpToYear = useCallback((fy: string) => {
    flushSync(() => {
      setShowAllYears(true)
    })
    focusTarget(`year-${fy}`)
  }, [])

  const handleJumpToInvalidFilings = useCallback(() => {
    flushSync(() => {
      setInvalidListOpen(true)
    })
    focusTarget('invalid-filings')
  }, [])

  const handleJumpToSection = useCallback((sectionId: SectionId) => {
    focusTarget(sectionId)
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
      } else if (hash.startsWith('year-')) {
        setShowAllYears(true)
      } else if (hash === 'invalid-filings') {
        setInvalidListOpen(true)
      }
    }
    syncHash()
    window.addEventListener('hashchange', syncHash)
    return () => window.removeEventListener('hashchange', syncHash)
  }, [])

  const handleDownloadRaw = () =>
    downloadRawJson(source.rawText, source.filename, source.originalFile)

  const story = result.ok ? result.story : null
  const isEmptyFilings = story !== null && story.totalRecords === 0
  const handleDownloadCleaned = () => {
    if (!story) return
    downloadJson(
      formatCleanedExportJson(story),
      `company-brief-cleaned-${story.view}.json`,
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <output aria-live="polite" aria-atomic="true" className="sr-only">
        {statusMessage}
      </output>

      <header className="bg-navy text-white">
        {story ? (
          <CompanyHeader
            company={story.company}
            incorporatedDisplay={story.incorporatedDisplay}
            latestAccountsFy={story.latestAccountsFy}
            onOpenFile={() => setOpenFileOpen(true)}
          />
        ) : null}
      </header>

      <main className="flex-1">
        {!result.ok || !story ? (
          <LoadErrorView
            error={
              result.ok
                ? { kind: 'empty', message: 'This file is empty' }
                : result.error
            }
            filename={directError?.filename ?? source.filename}
            onLoadSample={handleLoadSample}
            onOpenFile={() => setOpenFileOpen(true)}
          />
        ) : isEmptyFilings ? (
          <NoFilingsView
            company={story.company}
            isSample={source.isSample}
            onOpenFile={() => setOpenFileOpen(true)}
            onLoadSample={handleLoadSample}
          />
        ) : (
          <>
            <SectionNav onNavigate={handleJumpToSection} />
            <StorySection
              story={story}
              onJumpToFinding={handleJumpToFinding}
              onJumpToFindings={() => handleJumpToSection('findings')}
              onJumpToInvalidFilings={handleJumpToInvalidFilings}
            />
            <ChartsSection
              story={story}
              view={view}
              onChangeView={setView}
              onSelectFiling={handleSelectFiling}
              onJumpToFinding={handleJumpToFinding}
            />
            <LedgerSection
              story={story}
              showAllYears={showAllYears}
              onToggleAllYears={setShowAllYears}
              onSelectFiling={handleSelectFiling}
              onJumpToFinding={handleJumpToFinding}
            />
            <FindingsSection
              story={story}
              openFindingIds={openFindingIds}
              collapsedCheckIds={collapsedCheckIds}
              onToggleFinding={handleToggleFinding}
              onSelectFiling={handleSelectFiling}
              onJumpToYear={handleJumpToYear}
            />
            <InvalidFilingsSection
              invalidFilings={story.invalidFilings}
              isOpen={invalidListOpen}
              onToggle={setInvalidListOpen}
            />
          </>
        )}
      </main>

      <Footer
        isSample={source.isSample && result.ok}
        showDownloads={result.ok}
        onDownloadRaw={handleDownloadRaw}
        onDownloadCleaned={handleDownloadCleaned}
      />

      <OpenFileDialog
        isOpen={openFileOpen}
        isSample={source.isSample && !directError}
        onClose={() => setOpenFileOpen(false)}
        onLoadFile={handleLoadFile}
        onLoadText={handleLoadText}
        onLoadSample={handleLoadSample}
      />

      {story && !isEmptyFilings ? (
        <FilingViewerDialog
          filing={selectedFiling}
          story={story}
          onClose={() => setSelectedFilingKey(null)}
          onJumpToFinding={handleJumpToFinding}
        />
      ) : null}
    </div>
  )
}

export function App({ today }: { today?: string }) {
  const [resetKey, setResetKey] = useState(0)
  return (
    <ErrorBoundary onResetToSample={() => setResetKey((k) => k + 1)}>
      <AppContent key={resetKey} today={today} />
    </ErrorBoundary>
  )
}

export default App
