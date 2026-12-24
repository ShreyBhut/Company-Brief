import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from './App.tsx'
import sampleRaw from './data/filings.json?raw'

describe('App', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('renders the header, story, three headline figures, check list, and footer', () => {
    render(<App />)

    expect(screen.getByText('Company story')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        name: 'Tarangini Packaging Private Limited',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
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
      screen.getByText(
        'Set up in July 2016. Revenue growth compares FY 2017-18, its first full year, with FY 2024-25.',
      ),
    ).toBeInTheDocument()

    const headlines = screen.getByLabelText('Headline figures')
    expect(within(headlines).getByText('₹11.25 Cr')).toBeInTheDocument()
    expect(within(headlines).getByText('₹1.02 Cr')).toBeInTheDocument()
    expect(within(headlines).getByText('11.7×')).toBeInTheDocument()
    expect(within(headlines).getByText('Revenue growth')).toBeInTheDocument()

    expect(screen.getByText('4 things to check')).toBeInTheDocument()
    const checkList = screen.getByLabelText('Things to check')
    expect(
      within(checkList).getByRole('link', {
        name: 'Probable unit mistake in FY 2023-24',
      }),
    ).toHaveAttribute('href', '#finding-unit_mistake-2023-24')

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
      render(<App />)

      const ledger = screen.getByLabelText('Year by year')
      expect(within(ledger).getByText('FY 2016-17')).toBeInTheDocument()
      expect(within(ledger).getByText('FY 2020-21')).toBeInTheDocument()
      expect(within(ledger).getByText('FY 2024-25')).toBeInTheDocument()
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

    render(<App />)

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
    render(<App />)

    const likelyRadio = screen.getByRole('radio', { name: 'Likely reading' })
    const filedRadio = screen.getByRole('radio', { name: 'As filed' })
    expect(likelyRadio).toBeChecked()
    expect(filedRadio).not.toBeChecked()

    expect(
      screen.getAllByText('+26% vs FY 2023-24 (likely figure)').length,
    ).toBeGreaterThan(0)
    expect(
      screen.getByText('Not compared: FY 2016-17 was a part year'),
    ).toBeInTheDocument()
    expect(screen.getAllByText('likely, filed ₹8.91 L').length).toBeGreaterThan(
      0,
    )
    expect(screen.getAllByText('likely, filed ₹77,000').length).toBeGreaterThan(
      0,
    )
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
      screen.getByText('Not comparable: check the FY 2023-24 unit'),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('+26% vs FY 2023-24 (likely figure)'),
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
        .getByText('FY 2023-24')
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

    render(<App />)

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
})
