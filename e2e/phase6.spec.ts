import { resolve } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const FIXTURES_DIR = resolve(process.cwd(), 'tests/fixtures')

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2026-12-24T12:00:00')
})

test('tablet 768px uses horizontal-row charts so latest years are visible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto('/')

  const mobileCharts = page.getByTestId('mobile-charts')
  await expect(mobileCharts).toBeVisible()
  await expect(
    page.getByRole('region', { name: 'Revenue and profit charts' }),
  ).toBeHidden()
  await expect(mobileCharts.getByText('₹11.25 Cr').first()).toBeVisible()
  await expect(mobileCharts.getByText('likely, filed ₹8.91 L')).toBeVisible()

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasOverflow).toBe(false)
})

test('1440px laptop: CSP headers active with no console errors, legend updates, table fits, 40-year chart opens at latest', async ({
  page,
}) => {
  const consoleErrors: string[] = []
  const pageErrors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => pageErrors.push(String(err)))

  await page.setViewportSize({ width: 1440, height: 900 })
  const response = await page.goto('/')
  const csp = response?.headers()['content-security-policy'] ?? ''
  expect(csp).toContain("default-src 'self'")
  expect(csp).toContain("font-src 'self'")
  expect(response?.headers()['x-content-type-options']).toBe('nosniff')
  expect(response?.headers()['x-frame-options']).toBe('DENY')

  await page.evaluate(() => document.fonts.ready)

  // Chart legend shows "Likely figure" in Likely reading and hides it in As filed
  const legend = page.getByLabel('Chart legend')
  await expect(legend.getByText('Likely figure')).toBeVisible()
  await expect(legend.getByText('Profit')).toBeVisible()
  await expect(legend.getByText('Loss')).toBeVisible()
  await expect(
    legend.getByText('Select a bar to see the filing.'),
  ).toBeVisible()

  // FY 2017-18 shows part-year note for both revenue and profit
  const fy2017 = page.locator('#year-2017-18')
  await expect(
    fy2017.getByText('Not compared: FY 2016-17 was a part year'),
  ).toHaveCount(2)

  // All table columns fit at 1440px with zero horizontal scroll inside the table wrapper
  await page.getByRole('button', { name: 'View as table' }).click()
  const tableFits = await page.evaluate(() => {
    const wrap = document.querySelector('table')?.parentElement
    if (!wrap) return false
    return wrap.scrollWidth <= wrap.clientWidth + 1
  })
  expect(tableFits).toBe(true)

  // Switching to As filed hides "Likely figure" from legend
  await page.getByRole('button', { name: 'View as chart' }).click()
  await page.getByText('As filed', { exact: true }).click()
  await expect(legend.getByText('Likely figure')).toBeHidden()

  // 40-year chart opens scrolled to the latest years
  await page.getByRole('button', { name: 'Open another file' }).click()
  await page
    .getByLabel('Choose JSON file')
    .setInputFiles(resolve(FIXTURES_DIR, '40-years.json'))
  await expect(
    page.getByRole('heading', {
      name: 'Narmada Foundry and Engineering Works Limited',
    }),
  ).toBeVisible()

  const chartBox = page.getByRole('region', {
    name: 'Revenue and profit charts',
  })
  const scrolledRight = await chartBox.evaluate(
    (el) => el.scrollWidth > el.clientWidth && el.scrollLeft > 0,
  )
  expect(scrolledRight).toBe(true)

  const axe = await new AxeBuilder({ page }).analyze()
  expect(
    axe.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([])
  expect(consoleErrors).toEqual([])
  expect(pageErrors).toEqual([])
})

test('360px phone: full-width latest revenue, >=44px tap targets, >=13px text, and empty-filings downloads stay visible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')

  // Latest revenue spans full width of the headline figures container
  const layout = await page.evaluate(() => {
    const aside = document.querySelector('aside[aria-label="Headline figures"]')
    const cards = aside?.querySelectorAll(':scope > div > div')
    if (!aside || !cards || cards.length < 3) return null
    const asideRect = aside.getBoundingClientRect()
    const revRect = cards[0].getBoundingClientRect()
    const profRect = cards[1].getBoundingClientRect()
    const growthRect = cards[2].getBoundingClientRect()
    return {
      revSpansFull: revRect.width >= asideRect.width - 4,
      profAndGrowthBelow:
        profRect.top >= revRect.bottom - 2 &&
        growthRect.top >= revRect.bottom - 2,
      profAndGrowthSideBySide: Math.abs(profRect.top - growthRect.top) < 4,
    }
  })
  expect(layout).toEqual({
    revSpansFull: true,
    profAndGrowthBelow: true,
    profAndGrowthSideBySide: true,
  })

  // No visible text smaller than 13px
  const tinyText = await page.evaluate(() => {
    const found: string[] = []
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    )
    let node: Node | null
    while ((node = walker.nextNode())) {
      const text = node.nodeValue?.trim() ?? ''
      if (!text) continue
      const el = node.parentElement
      if (!el) continue
      const style = getComputedStyle(el)
      if (style.display === 'none' || style.visibility === 'hidden') continue
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      const size = parseFloat(style.fontSize)
      if (size < 12.9) {
        found.push(`${size}px: ${text.slice(0, 30)}`)
      }
    }
    return found
  })
  expect(tinyText).toEqual([])

  // Tap targets >= 44px tall across visible buttons, links, and summaries
  const smallTargets = await page.evaluate(() => {
    const found: string[] = []
    const elements = document.querySelectorAll('a, button, summary')
    for (const el of elements) {
      const style = getComputedStyle(el)
      if (style.display === 'none' || style.visibility === 'hidden') continue
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      if (rect.height < 43.5) {
        found.push(
          `${Math.round(rect.height)}px: ${(el.textContent ?? '').trim().slice(0, 35)}`,
        )
      }
    }
    return found
  })
  expect(smallTargets).toEqual([])

  // Empty filings keeps download buttons visible
  await page.getByRole('button', { name: 'Open another file' }).click()
  await page.getByRole('button', { name: 'No filings yet' }).click()
  await expect(
    page.getByRole('button', { name: 'Download filings (JSON)' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Download original JSON' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', {
      name: 'Download cleaned data and findings (JSON)',
    }),
  ).toBeVisible()
})
