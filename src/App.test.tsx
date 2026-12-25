import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from './App.tsx'
import sampleRaw from './data/filings.json?raw'

const TEST_TODAY = '2026-12-24'

function hasExactText(text: string) {
  return (_content: string, element: Element | null) =>
    element?.textContent === text &&
    Array.from(element.children).every((child) => child.textContent !== text)
}

describe('App', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('renders the header, story, three headline figures, check list, and footer', () => {
    render(<App today={TEST_TODAY} />)

    expect(screen.getByText('Company story')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        name: 'Tarangini Packaging Private Limited',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        (_content, element) =>
          element?.tagName === 'P' &&
          element.textContent ===
            'Incorporated 11 Jul 2016. Latest accounts: FY 2024-25.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText('This company and every figure are made up.'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', {
        name: 'Revenue grew from ₹96.4 L to ₹11.25 Cr',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(hasExactText('Set up in July 2016.')),
    ).toBeInTheDocument()

    const nav = screen.getByRole('navigation', { name: 'Page sections' })
    expect(within(nav).getByRole('link', { name: 'Story' })).toHaveAttribute(
      'href',
      '#story',
    )
    expect(within(nav).getByRole('link', { name: 'Charts' })).toHaveAttribute(
      'href',
      '#charts',
    )
    expect(
      within(nav).getByRole('link', { name: 'Year by year' }),
    ).toHaveAttribute('href', '#year-by-year')
    expect(within(nav).getByRole('link', { name: 'Findings' })).toHaveAttribute(
      'href',
      '#findings',
    )

    const headlines = screen.getByLabelText('Headline figures')
    expect(within(headlines).getByText('₹11.25 Cr')).toBeInTheDocument()
    expect(within(headlines).getByText('₹1.02 Cr')).toBeInTheDocument()
    expect(within(headlines).getByText('11.7×')).toBeInTheDocument()
    expect(within(headlines).getByText('Revenue growth')).toBeInTheDocument()
    expect(
      within(headlines).getByText(
        hasExactText('since FY 2017-18, its first full year'),
      ),
    ).toBeInTheDocument()
    expect(
      within(headlines).getByRole('figure', {
        name: 'Revenue trend from FY 2016-17 to FY 2024-25',
      }),
    ).toBeInTheDocument()
    expect(
      within(headlines).getByRole('figure', {
        name: 'Profit and loss trend from FY 2016-17 to FY 2024-25',
      }),
    ).toBeInTheDocument()

    expect(screen.getByText('4 things to check')).toBeInTheDocument()
    const checkList = screen.getByLabelText('Things to check')
    expect(
      within(checkList).getByRole('link', {
        name: 'Probable unit mistake in FY 2023-24',
      }),
    ).toHaveAttribute('href', '#finding-unit_mistake-2023-24')
    expect(
      within(checkList).getByText('6 years between FY 2018-19 and FY 2024-25'),
    ).toBeInTheDocument()
    expect(within(checkList).getAllByText('FY 2023-24')).toHaveLength(1)
    expect(within(checkList).getAllByText('FY 2020-21')).toHaveLength(1)

    expect(
      screen.getByRole('heading', { name: 'Revenue and profit' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Revenue and profit charts use different rupee scales.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/FY 2023-24 looks like a unit mistake/),
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        'Made-up data. A take-home project, not an official FileSure record.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', {
        name: 'Download cleaned data and findings (JSON)',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Source code' })).toHaveAttribute(
      'href',
      'https://github.com/ShreyBhut/Company-Brief',
    )
  })

  it('renders the year-by-year ledger, three finding groups, auto-expands linked findings, and opens the filing viewer', async () => {
    const user = userEvent.setup()

    const origShowModal = HTMLDialogElement.prototype.showModal
    const origClose = HTMLDialogElement.prototype.close
    const origScrollIntoView = Element.prototype.scrollIntoView
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
    }
    Element.prototype.scrollIntoView = function () {}

    try {
      render(<App today={TEST_TODAY} />)

      const ledger = screen.getByLabelText('Year by year')
      expect(
        within(ledger).getByText('FY 2016-17', { selector: 'div' }),
      ).toBeInTheDocument()
      expect(
        within(ledger).getByText('FY 2020-21', { selector: 'div' }),
      ).toBeInTheDocument()
      expect(
        within(ledger).getByText('FY 2024-25', { selector: 'div' }),
      ).toBeInTheDocument()
      expect(
        within(ledger).queryByRole('button', { name: 'View filing' }),
      ).not.toBeInTheDocument()
      expect(
        within(ledger).getByRole('link', { name: 'No accounts in this file' }),
      ).toHaveAttribute('href', '#finding-missing_accounts-2020-21')

      // Findings in 3 groups: Please check open, Handled for you & Good to know collapsed
      const findingsSection = screen.getByLabelText('What we found in the data')
      expect(
        within(findingsSection).getByRole('heading', {
          name: 'Please check (4)',
        }),
      ).toBeInTheDocument()
      expect(
        within(findingsSection).getByRole('heading', {
          name: 'Handled for you (4)',
        }),
      ).toBeInTheDocument()
      expect(
        within(findingsSection).getByRole('heading', {
          name: 'Good to know (2)',
        }),
      ).toBeInTheDocument()

      const revisedDetails = findingsSection.querySelector(
        '#finding-revised_accounts-2021-22',
      )
      expect(revisedDetails).not.toHaveAttribute('open')

      // Clicking ledger marker auto-expands the collapsed finding
      const revisedMarker = within(ledger).getByRole('link', {
        name: 'Revised',
      })
      await user.click(revisedMarker)
      expect(revisedDetails).toHaveAttribute('open')

      // Event link opens filing viewer with plain labels & exact filed values
      const directorButton = within(ledger).getByRole('button', {
        name: 'Arvind Rao left',
      })
      await user.click(directorButton)

      const dialog = screen.getByRole('dialog')
      expect(within(dialog).getByText('Filed on')).toBeInTheDocument()
      expect(within(dialog).getByText('2020-12-02')).toBeInTheDocument()
      expect(within(dialog).getByText('Director')).toBeInTheDocument()
      expect(within(dialog).getByText('Arvind Rao')).toBeInTheDocument()

      await user.click(
        within(dialog).getByRole('button', { name: 'Close filing viewer' }),
      )
      expect(dialog).not.toHaveAttribute('open')
      expect(directorButton).toHaveFocus()
    } finally {
      HTMLDialogElement.prototype.showModal = origShowModal
      HTMLDialogElement.prototype.close = origClose
      Element.prototype.scrollIntoView = origScrollIntoView
    }
  })

  it('downloads the cleaned JSON reflecting the active view with filed values kept', async () => {
    const user = userEvent.setup()
    const capturedBlobs: Blob[] = []

    vi.spyOn(URL, 'createObjectURL').mockImplementation(
      (obj: Blob | MediaSource) => {
        if (obj instanceof Blob) capturedBlobs.push(obj)
        return 'blob:mock-cleaned'
      },
    )
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    render(<App today={TEST_TODAY} />)

    await user.click(
      screen.getByRole('button', {
        name: 'Download cleaned data and findings (JSON)',
      }),
    )

    expect(capturedBlobs).toHaveLength(1)
    const parsed = JSON.parse(await (capturedBlobs[0] as Blob).text()) as {
      view: string
      years: Array<{
        financial_year: string
        accounts: Record<string, unknown> | null
      }>
    }
    expect(parsed.view).toBe('likely')
    const fy2023 = parsed.years.find((y) => y.financial_year === '2023-24')
    expect(fy2023?.accounts).toMatchObject({
      is_likely_adjusted: true,
      revenue_display: '₹8.91 Cr',
      filed_revenue_display: '₹8.91 L',
    })
  })

  it('switches the whole page between Likely reading and As filed and toggles the data table', async () => {
    const user = userEvent.setup()
    render(<App today={TEST_TODAY} />)

    const likelyRadio = screen.getByRole('radio', { name: 'Likely reading' })
    const filedRadio = screen.getByRole('radio', { name: 'As filed' })
    expect(likelyRadio).toBeChecked()
    expect(filedRadio).not.toBeChecked()

    expect(
      screen.getAllByText(hasExactText('+26% vs FY 2023-24 (likely figure)'))
        .length,
    ).toBeGreaterThan(0)
    expect(
      screen.getAllByText(
        hasExactText('Not compared: FY 2016-17 was a part year'),
      ),
    ).toHaveLength(1)
    const fy2023Row = within(screen.getByLabelText('Year by year'))
      .getByText('FY 2023-24', { selector: 'div' })
      .closest('li')
    expect(fy2023Row?.textContent).not.toContain('(likely figure)')
    expect(fy2023Row?.textContent).toContain('+40% vs FY 2022-23')
    const fy2024Row = within(screen.getByLabelText('Year by year'))
      .getByText('FY 2024-25', { selector: 'div' })
      .closest('li')
    expect(fy2024Row?.textContent).toContain(
      '+26% vs FY 2023-24 (likely figure)',
    )
    expect(
      screen.getAllByText(hasExactText('likely, filed ₹8.91 L')).length,
    ).toBeGreaterThan(0)
    expect(
      screen.getAllByText(hasExactText('likely, filed ₹77,000')).length,
    ).toBeGreaterThan(0)
    expect(screen.getAllByText('−₹22.6 L loss').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Revised').length).toBeGreaterThan(0)
    expect(screen.getAllByText('No accounts').length).toBeGreaterThan(0)

    const revBar2023 = screen.getAllByRole('button', {
      name: /FY 2023-24 revenue: ₹8\.91 Cr, likely, filed ₹8\.91 L/,
    })
    expect(revBar2023.length).toBeGreaterThan(0)

    await user.click(filedRadio)
    expect(filedRadio).toBeChecked()
    expect(
      screen.getByText(
        hasExactText('Not comparable: check the FY 2023-24 unit'),
      ),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(hasExactText('+26% vs FY 2023-24 (likely figure)')),
    ).not.toBeInTheDocument()
    const unitFindingAsFiled = screen
      .getByLabelText('What we found in the data')
      .querySelector('#finding-unit_mistake-2023-24')
    expect(unitFindingAsFiled?.textContent).toContain(
      'Showing the filed values (₹8.91 L revenue and ₹77,000 profit)',
    )
    expect(unitFindingAsFiled?.textContent).not.toContain('₹8.91 Cr')
    expect(unitFindingAsFiled?.textContent).not.toContain('₹77 L')
    expect(
      within(screen.getByLabelText('Year by year'))
        .getByText('FY 2023-24', { selector: 'div' })
        .closest('li')?.textContent,
    ).toContain('₹8.91 L')
    expect(screen.getAllByText('check unit').length).toBeGreaterThan(0)
    expect(
      screen.getAllByRole('button', {
        name: /FY 2023-24 revenue: ₹8\.91 L, check unit/,
      }).length,
    ).toBeGreaterThan(0)

    const tableToggle = screen.getByRole('button', { name: 'View as table' })
    await user.click(tableToggle)
    expect(
      screen.getByRole('button', { name: 'View as chart' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('table', {
        name: 'Revenue, profit, and margin by financial year (As filed)',
      }),
    ).toBeInTheDocument()
  })

  it('downloads the loaded filings JSON byte for byte from top bar and footer', async () => {
    const user = userEvent.setup()
    const capturedBlobs: Blob[] = []

    const createObjectUrlSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockImplementation((obj: Blob | MediaSource) => {
        if (obj instanceof Blob) capturedBlobs.push(obj)
        return 'blob:mock-filings'
      })
    const revokeObjectUrlSpy = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {})
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})

    render(<App today={TEST_TODAY} />)

    await user.click(
      screen.getByRole('button', { name: 'Download filings (JSON)' }),
    )
    await user.click(
      screen.getByRole('button', { name: 'Download original JSON' }),
    )

    expect(createObjectUrlSpy).toHaveBeenCalledTimes(2)
    expect(revokeObjectUrlSpy).toHaveBeenCalledTimes(2)
    expect(clickSpy).toHaveBeenCalledTimes(2)

    for (const blob of capturedBlobs) {
      expect(blob.size).toBe(new TextEncoder().encode(sampleRaw).byteLength)
      expect(await blob.text()).toBe(sampleRaw)
    }
  })

  it('downloads the original File object byte for byte, including a leading UTF-8 BOM', async () => {
    const user = userEvent.setup()
    const origShowModal = HTMLDialogElement.prototype.showModal
    const origClose = HTMLDialogElement.prototype.close
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
    }

    const capturedObjects: Array<Blob | MediaSource> = []
    vi.spyOn(URL, 'createObjectURL').mockImplementation(
      (obj: Blob | MediaSource) => {
        capturedObjects.push(obj)
        return 'blob:bom-file'
      },
    )
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    try {
      const jsonText = JSON.stringify({
        company: 'BOM Preserved Pvt Ltd',
        filings: [
          {
            id: 'B1',
            form: 'Incorporation',
            filed: '2023-05-10',
            financial_year: null,
            directors: ['Asha Nair'],
            capital_inr: 100000,
          },
        ],
      })
      const jsonBytes = new TextEncoder().encode(jsonText)
      const bomBytes = new Uint8Array([0xef, 0xbb, 0xbf, ...jsonBytes])
      const bomFile = new File([bomBytes], 'with-bom.json', {
        type: 'application/json',
      })

      render(<App today={TEST_TODAY} />)
      await user.click(
        screen.getByRole('button', { name: 'Open another file' }),
      )
      const input = screen.getByLabelText('Choose JSON file')
      await user.upload(input, bomFile)

      expect(
        await screen.findByRole('heading', { name: 'BOM Preserved Pvt Ltd' }),
      ).toBeInTheDocument()
      expect(screen.getByRole('status')).toHaveTextContent(
        'Loaded BOM Preserved Pvt Ltd with 1 filing.',
      )

      await user.click(
        screen.getByRole('button', { name: 'Download filings (JSON)' }),
      )

      expect(capturedObjects).toHaveLength(1)
      expect(capturedObjects[0]).toBe(bomFile)
      const downloadedBytes = new Uint8Array(
        await (capturedObjects[0] as Blob).arrayBuffer(),
      )
      expect(downloadedBytes).toEqual(bomBytes)
      expect(downloadedBytes[0]).toBe(0xef)
      expect(downloadedBytes[1]).toBe(0xbb)
      expect(downloadedBytes[2]).toBe(0xbf)
    } finally {
      HTMLDialogElement.prototype.showModal = origShowModal
      HTMLDialogElement.prototype.close = origClose
    }
  })

  it('shows the company name, "No filings yet", downloads, and recovery actions for filings: []', async () => {
    const user = userEvent.setup()
    const origShowModal = HTMLDialogElement.prototype.showModal
    const origClose = HTMLDialogElement.prototype.close
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
    }

    try {
      render(<App today={TEST_TODAY} />)
      await user.click(
        screen.getByRole('button', { name: 'Open another file' }),
      )
      await user.click(screen.getByRole('button', { name: 'No filings yet' }))

      expect(
        screen.getByRole('heading', {
          name: 'Deccan Solar Systems Private Limited',
        }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('heading', { name: 'No filings yet' }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Download filings (JSON)' }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Download original JSON' }),
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', {
          name: 'Download cleaned data and findings (JSON)',
        }),
      ).toBeInTheDocument()
      expect(
        screen.queryByLabelText('Headline figures'),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByLabelText('Revenue and profit'),
      ).not.toBeInTheDocument()
      expect(screen.queryByLabelText('Year by year')).not.toBeInTheDocument()
      expect(
        screen.queryByLabelText('What we found in the data'),
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Load sample file' }),
      ).toBeInTheDocument()
    } finally {
      HTMLDialogElement.prototype.showModal = origShowModal
      HTMLDialogElement.prototype.close = origClose
    }
  })

  it('links the unreadable-records notice near the top to the separate details section', async () => {
    const user = userEvent.setup()
    const origShowModal = HTMLDialogElement.prototype.showModal
    const origClose = HTMLDialogElement.prototype.close
    const origScrollIntoView = Element.prototype.scrollIntoView
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
    }
    Element.prototype.scrollIntoView = function () {}

    try {
      render(<App today={TEST_TODAY} />)
      await user.click(
        screen.getByRole('button', { name: 'Open another file' }),
      )
      await user.click(
        screen.getByRole('button', { name: 'Some unreadable records' }),
      )

      const notice = screen.getByLabelText('Unreadable records notice')
      const link = within(notice).getByRole('link', {
        name: "3 filings couldn't be read",
      })
      expect(link).toHaveAttribute('href', '#invalid-filings')
      await user.click(link)

      const invalidSection = document.getElementById('invalid-filings')
      expect(invalidSection).toHaveFocus()
      expect(
        within(screen.getByLabelText('What we found in the data')).queryByText(
          /couldn't be read/i,
        ),
      ).not.toBeInTheDocument()
    } finally {
      HTMLDialogElement.prototype.showModal = origShowModal
      HTMLDialogElement.prototype.close = origClose
      Element.prototype.scrollIntoView = origScrollIntoView
    }
  })

  it('uses the device local date when no today prop is passed', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      vi.setSystemTime(new Date(2026, 11, 25, 12, 0, 0))
      const user = userEvent.setup()
      const origShowModal = HTMLDialogElement.prototype.showModal
      const origClose = HTMLDialogElement.prototype.close
      HTMLDialogElement.prototype.showModal = function () {
        this.setAttribute('open', '')
      }
      HTMLDialogElement.prototype.close = function () {
        this.removeAttribute('open')
      }

      try {
        render(<App />)
        await user.click(
          screen.getByRole('button', { name: 'Open another file' }),
        )
        const payload = JSON.stringify({
          company: 'Today Filing Co',
          filings: [
            {
              id: 'T1',
              form: 'Incorporation',
              filed: '2026-12-25',
              financial_year: null,
              directors: ['Asha'],
              capital_inr: 100000,
            },
          ],
        })
        await user.upload(
          screen.getByLabelText('Choose JSON file'),
          new File([payload], 'today.json', { type: 'application/json' }),
        )
        expect(
          await screen.findByRole('heading', { name: 'Today Filing Co' }),
        ).toBeInTheDocument()
        expect(
          screen.queryByText(/Filing dated in the future/),
        ).not.toBeInTheDocument()
      } finally {
        HTMLDialogElement.prototype.showModal = origShowModal
        HTMLDialogElement.prototype.close = origClose
      }
    } finally {
      vi.useRealTimers()
    }
  })

  it('replaces the previous company with the dedicated error panel on failed loads', async () => {
    const user = userEvent.setup()
    const origShowModal = HTMLDialogElement.prototype.showModal
    const origClose = HTMLDialogElement.prototype.close
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '')
    }
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open')
    }

    try {
      render(<App today={TEST_TODAY} />)
      await user.click(
        screen.getByRole('button', { name: 'Open another file' }),
      )
      await user.click(screen.getByRole('button', { name: 'Load pasted JSON' }))

      expect(screen.getByRole('alert')).toHaveTextContent('This file is empty')
      expect(
        screen.queryByText('Tarangini Packaging Private Limited'),
      ).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Load sample file' }))
      expect(
        screen.getByRole('heading', {
          name: 'Tarangini Packaging Private Limited',
        }),
      ).toBeInTheDocument()
    } finally {
      HTMLDialogElement.prototype.showModal = origShowModal
      HTMLDialogElement.prototype.close = origClose
    }
  })
})
