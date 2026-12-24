import { cleanup, render, screen } from '@testing-library/react'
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

    expect(screen.getByText('₹11.25 Cr')).toBeInTheDocument()
    expect(screen.getByText('₹1.02 Cr')).toBeInTheDocument()
    expect(screen.getByText('11.7×')).toBeInTheDocument()
    expect(screen.getByText('Revenue growth')).toBeInTheDocument()

    expect(screen.getByText('4 things to check')).toBeInTheDocument()
    expect(
      screen.getByText('Probable unit mistake in FY 2023-24'),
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
