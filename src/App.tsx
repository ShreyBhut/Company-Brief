import { useMemo, useState } from 'react'
import sampleRaw from './data/filings.json?raw'
import { DEFAULT_VIEW, analyzeFilings, type StoryView } from './domain/index.ts'
import { ChartsSection } from './ui/ChartsSection.tsx'
import { CompanyHeader } from './ui/CompanyHeader.tsx'
import { Footer } from './ui/Footer.tsx'
import { StorySection } from './ui/StorySection.tsx'
import { TopBar } from './ui/TopBar.tsx'
import { downloadRawJson } from './ui/download.ts'

const FIXED_TODAY = '2026-12-24'

export function App() {
  const [view, setView] = useState<StoryView>(DEFAULT_VIEW)

  const result = useMemo(
    () => analyzeFilings(sampleRaw, view, FIXED_TODAY),
    [view],
  )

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
        <StorySection story={story} />
        <ChartsSection story={story} view={view} onChangeView={setView} />
      </main>

      <Footer isSample onDownloadRaw={handleDownloadRaw} />
    </div>
  )
}

export default App
