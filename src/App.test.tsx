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
    expect(
      screen.getByText('Probable unit mistake in FY 2023-24'),
    ).toBeInTheDocument()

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
    expect(screen.getByRole('link', { name: 'Source code' })).toHaveAttribute(
      'href',
      'https://github.com/ShreyBhut/Company-Brief',
    )
  })

  it('switches the whole page between Likely reading and As filed and toggles the data table', async () => {
    const user = userEvent.setup()
    render(<App />)

    const likelyRadio = screen.getByRole('radio', { name: 'Likely reading' })
    const filedRadio = screen.getByRole('radio', { name: 'As filed' })
    expect(likelyRadio).toBeChecked()
    expect(filedRadio).not.toBeChecked()

    expect(
      screen.getByText('+26% vs FY 2023-24 (likely figure)'),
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
