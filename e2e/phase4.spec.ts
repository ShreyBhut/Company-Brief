import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2026-12-24T12:00:00')
})

test('1440px laptop: links jump to findings, viewer opens/closes by keyboard, cleaned JSON downloads, and passes axe', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  // "4 things to check" starts collapsed; expand and jump to a finding
  await page.getByText('4 things to check').click()
  const checkLink = page
    .locator('[aria-label="Things to check"]')
    .getByRole('link', { name: 'Probable unit mistake in FY 2023-24' })
  await expect(checkLink).toHaveAttribute(
    'href',
    '#finding-unit_mistake-2023-24',
  )
  await checkLink.click()
  await expect(page.locator('#finding-unit_mistake-2023-24')).toBeVisible()
  await expect(page.locator('#finding-unit_mistake-2023-24')).toBeFocused()

  // Ledger marker jumps to a collapsed "Handled for you" finding and expands it
  const revisedFinding = page.locator('#finding-revised_accounts-2021-22')
  await expect(revisedFinding).not.toHaveAttribute('open', '')
  const chartRevisedMarker = page
    .getByRole('region', { name: 'Revenue and profit charts' })
    .getByRole('link', { name: 'Revised' })
  await chartRevisedMarker.click()
  await expect(revisedFinding).toHaveAttribute('open', '')

  // Chart bar opens filing viewer by keyboard (Enter) and Esc returns focus
  const revBar2023 = page
    .getByRole('region', { name: 'Revenue and profit charts' })
    .getByRole('button', {
      name: /FY 2023-24 revenue: ₹8\.91 Cr, likely, filed ₹8\.91 L/,
    })
  await revBar2023.focus()
  await expect(revBar2023).toBeFocused()
  await page.keyboard.press('Enter')

  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText('Filed on', { exact: true })).toBeVisible()
  await expect(dialog.getByText('2024-10-30', { exact: true })).toBeVisible()
  await expect(dialog.getByText('lakhs', { exact: true })).toBeVisible()
  await expect(dialog.getByText('8.91', { exact: true })).toBeVisible()
  await expect(dialog.getByText('₹8.91 L', { exact: true })).toBeVisible()
  await expect(dialog.getByText(/₹8\.91 Cr/)).toBeVisible()

  // Check axe with dialog open
  const axeDialog = await new AxeBuilder({ page }).analyze()
  expect(
    axeDialog.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([])

  // Close by Escape and confirm focus returns to the chart bar
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(revBar2023).toBeFocused()

  // Open from ledger event link and close via backdrop click
  const directorEvent = page
    .locator('[aria-label="Year by year"]')
    .getByRole('button', { name: 'Arvind Rao left' })
  await directorEvent.focus()
  await page.keyboard.press('Enter')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText('Filing S1130, FY 2020-21')).toBeVisible()

  // Backdrop click on left side of viewport closes the right side panel
  await page.mouse.click(40, 200)
  await expect(dialog).toBeHidden()
  await expect(directorEvent).toBeFocused()

  // Mixed units finding shows compact links labelled by year
  const mixedUnits = page.locator(
    '#finding-mixed_units-2016-17-2017-18-2018-19-2019-20-2021-22-2022-23-2023-24-2024-25',
  )
  await mixedUnits.locator('summary').click()
  await expect(mixedUnits).toHaveAttribute('open', '')
  await expect(
    mixedUnits.getByRole('button', { name: 'FY 2016-17' }),
  ).toBeVisible()
  await expect(
    mixedUnits.getByRole('button', { name: /FY 2021-22/ }).first(),
  ).toBeVisible()

  // Cleaned JSON download matches the active view and includes filed values
  const downloadPromise = page.waitForEvent('download')
  await page
    .getByRole('button', { name: 'Download cleaned data and findings (JSON)' })
    .click()
  const download = await downloadPromise
  const stream = await download.createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of stream) {
    chunks.push(Buffer.from(chunk))
  }
  const cleaned = JSON.parse(Buffer.concat(chunks).toString('utf8')) as {
    view: string
    years: Array<{
      financial_year: string
      accounts: Record<string, unknown> | null
    }>
  }
  expect(cleaned.view).toBe('likely')
  const fy2023 = cleaned.years.find((y) => y.financial_year === '2023-24')
  expect(fy2023?.accounts).toMatchObject({
    is_likely_adjusted: true,
    revenue_display: '₹8.91 Cr',
    filed_revenue_display: '₹8.91 L',
  })

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasOverflow).toBe(false)

  const axePage = await new AxeBuilder({ page }).analyze()
  expect(
    axePage.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([])
})

test('360px phone: bottom-sheet viewer opens/closes by keyboard, no sideways scroll, and passes axe', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')

  const mobileBar = page
    .getByTestId('mobile-charts')
    .getByRole('button', { name: /FY 2018-19 revenue: ₹2\.15 Cr/ })
  await mobileBar.scrollIntoViewIfNeeded()
  await mobileBar.focus()
  await page.keyboard.press('Enter')

  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText('29/10/2019')).toBeVisible()

  // Bottom sheet should sit at the bottom edge of the 360x800 viewport
  const box = await dialog.boundingBox()
  expect(box).not.toBeNull()
  expect(Math.round(box?.width ?? 0)).toBe(360)
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeGreaterThanOrEqual(799)

  const axeDialog = await new AxeBuilder({ page }).analyze()
  expect(
    axeDialog.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([])

  // Close with close button via keyboard and verify focus returns
  const closeButton = dialog.getByRole('button', {
    name: 'Close filing viewer',
  })
  await expect(closeButton).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(mobileBar).toBeFocused()

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasOverflow).toBe(false)

  const axePage = await new AxeBuilder({ page }).analyze()
  expect(
    axePage.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([])
})
