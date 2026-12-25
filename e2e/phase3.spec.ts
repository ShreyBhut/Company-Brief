import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2026-12-24T12:00:00')
})

test('1440px laptop renders vertical charts, view switch, table toggle, small bars >= 2px, and passes axe', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  const chartsSection = page.locator('[aria-label="Revenue and profit"]')
  await expect(chartsSection).toBeVisible()
  await expect(
    chartsSection.getByText(
      'Revenue and profit charts use different rupee scales.',
    ),
  ).toBeVisible()
  await expect(
    chartsSection.getByText(/FY 2023-24 looks like a unit mistake/),
  ).toBeVisible()

  // Likely reading is active by default
  const smallBar = page
    .getByRole('button', { name: /FY 2016-17 revenue: ₹18\.4 L/ })
    .first()
  await expect(smallBar).toBeVisible()
  const smallBarFill = smallBar.locator('.bg-navy')
  const smallBarBox = await smallBarFill.boundingBox()
  expect(smallBarBox).not.toBeNull()
  expect(smallBarBox?.height ?? 0).toBeGreaterThanOrEqual(2)

  // Hatched likely bar + filed beside it, revised marker, empty 2020-21
  await expect(chartsSection.getByText('filed ₹8.91 L').first()).toBeVisible()
  await expect(chartsSection.getByText('Revised').first()).toBeVisible()
  await expect(chartsSection.getByText('No accounts').first()).toBeVisible()
  await expect(chartsSection.getByText('−₹22.6 L loss').first()).toBeVisible()

  // Keyboard reachability
  await smallBar.focus()
  await expect(smallBar).toBeFocused()

  const axeLikely = await new AxeBuilder({ page }).analyze()
  expect(
    axeLikely.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([])

  // Switch to As filed -> updates headline figures and charts
  await page.getByText('As filed', { exact: true }).click()
  await expect(
    page
      .locator('[aria-label="Headline figures"]')
      .getByText('Not comparable: check the FY 2023-24 unit'),
  ).toBeVisible()
  await expect(chartsSection.getByText('check unit').first()).toBeVisible()

  const filedSmallBar = page
    .getByRole('button', { name: /FY 2023-24 profit: ₹77,000, check unit/ })
    .first()
  const filedFillBox = await filedSmallBar.locator('.bg-profit').boundingBox()
  expect(filedFillBox).not.toBeNull()
  expect(filedFillBox?.height ?? 0).toBeGreaterThanOrEqual(2)

  const axeFiled = await new AxeBuilder({ page }).analyze()
  expect(
    axeFiled.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([])

  // View as table
  await page.getByRole('button', { name: 'View as table' }).click()
  await expect(
    page.getByRole('table', {
      name: 'Revenue, profit, and margin by financial year (As filed)',
    }),
  ).toBeVisible()

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasOverflow).toBe(false)
})

test('390px and 360px phone layouts render horizontal chart rows with all values printed and zero overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const mobileCharts = page.getByTestId('mobile-charts')
  await expect(mobileCharts).toBeVisible()
  await expect(mobileCharts.getByText('₹18.4 L').first()).toBeVisible()
  await expect(mobileCharts.getByText('₹11.25 Cr').first()).toBeVisible()
  await expect(
    mobileCharts.getByText('likely, filed ₹8.91 L').first(),
  ).toBeVisible()
  await expect(mobileCharts.getByText('−₹22.6 L loss').first()).toBeVisible()

  // Desktop vertical region should be hidden under 640px
  await expect(
    page.getByRole('region', { name: 'Revenue and profit charts' }),
  ).toBeHidden()

  const overflow390 = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(overflow390).toBe(false)

  await page.getByText('As filed', { exact: true }).click()
  await expect(mobileCharts.getByText('check unit').first()).toBeVisible()

  const axe390 = await new AxeBuilder({ page }).analyze()
  expect(
    axe390.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([])

  // Also check 360px narrow phone
  await page.setViewportSize({ width: 360, height: 800 })
  const overflow360 = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(overflow360).toBe(false)
})
