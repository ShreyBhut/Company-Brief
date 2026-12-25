import { useEffect, useRef, useState } from 'react'

export type SectionId = 'story' | 'charts' | 'year-by-year' | 'findings'

const NAV_ITEMS: Array<{ id: SectionId; label: string }> = [
  { id: 'story', label: 'Story' },
  { id: 'charts', label: 'Charts' },
  { id: 'year-by-year', label: 'Year by year' },
  { id: 'findings', label: 'Findings' },
]

type SectionNavProps = {
  onNavigate?: (sectionId: SectionId) => void
}

export function SectionNav({ onNavigate }: SectionNavProps) {
  const [activeId, setActiveId] = useState<SectionId>('story')
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const updateActive = () => {
      const navBottom = navRef.current?.getBoundingClientRect().bottom ?? 45
      const markerY = navBottom + 32
      let current: SectionId = 'story'
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id)
        if (el && el.getBoundingClientRect().top <= markerY) {
          current = item.id
        }
      }
      setActiveId(current)
    }

    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [])

  return (
    <nav
      ref={navRef}
      aria-label="Page sections"
      className="sticky top-0 z-20 border-b border-line bg-surface"
    >
      <div className="mx-auto flex max-w-[1040px] items-center gap-1 overflow-x-auto px-3 sm:gap-3 sm:px-8">
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={isActive ? 'location' : undefined}
              onClick={(event) => {
                setActiveId(item.id)
                if (onNavigate) {
                  event.preventDefault()
                  onNavigate(item.id)
                }
              }}
              className={`inline-flex min-h-11 shrink-0 items-center border-b-2 px-2.5 text-[14px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:px-3 sm:text-[15px] ${
                isActive
                  ? 'border-navy text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {item.label}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
