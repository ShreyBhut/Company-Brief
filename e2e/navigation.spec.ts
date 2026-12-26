import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2026-12-24T12:00:00')
})

async function assertBelowStickyNav(page: Page, selector: string) {
  const nav = page.getByRole('navigation', { name: 'Page sections' })
  const target = page.locator(selector)
  await expect(target).toBeVisible()

  const coords = await page.evaluate(
    ({ sel }) => {
      const navEl = document.querySelector('nav[aria-label="Page sections"]')
      const targetEl = document.querySelector(sel)
      if (!navEl || !targetEl) return null
      return {
        navBottom: navEl.getBoundingClientRect().bottom,
        targetTop: targetEl.getBoundingClientRect().top,
      }
    },
    { sel: selector },
  )
  expect(coords).not.toBeNull()
  expect(
    coords?.targetTop ?? -1,
    `expected ${selector} top (${coords?.targetTop}) >= sticky nav bottom (${coords?.navBottom})`,
  ).toBeGreaterThanOrEqual((coords?.navBottom ?? 9999) - 1)
  await expect(nav).toBeVisible()
}

test('1200x750 laptop: sticky nav, single findings, and years all land below the sticky bar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1200, height: 750 })
  await page.goto('/')

  const nav = page.getByRole('navigation', { name: 'Page sections' })
  await nav.getByRole('link', { name: 'Findings' }).click()
  await assertBelowStickyNav(page, '#findings')
  await expect(nav.getByRole('link', { name: 'Findings' })).toHaveAttribute(
    'aria-current',
    'location',
  )

  await nav.getByRole('link', { name: 'Year by year' }).click()
  await assertBelowStickyNav(page, '#year-by-year')
  await expect(nav.getByRole('link', { name: 'Year by year' })).toHaveAttribute(
    'aria-current',
    'location',
  )

  await nav.getByRole('link', { name: 'Charts' }).click()
  await assertBelowStickyNav(page, '#charts')
  await expect(nav.getByRole('link', { name: 'Charts' })).toHaveAttribute(
    'aria-current',
    'location',
  )

  await nav.getByRole('link', { name: 'Story' }).click()
  await assertBelowStickyNav(page, '#story')
  await expect(nav.getByRole('link', { name: 'Story' })).toHaveAttribute(
    'aria-current',
    'location',
  )

  // Jump from check grid to single open finding
  // Expand "4 things to check" (collapsed by default), then click a finding link.
  await page.getByText('4 things to check').click()
  await page
    .locator('[aria-label="Things to check"]')
    .getByRole('link', { name: 'Probable unit mistake in FY 2023-24' })
    .click()
  await assertBelowStickyNav(page, '#finding-unit_mistake-2023-24')

  // Jump from a year marker to a collapsed finding
  await nav.getByRole('link', { name: 'Year by year' }).click()
  await page
    .locator('#year-2021-22')
    .getByRole('link', { name: 'Revised' })
    .click()
  await assertBelowStickyNav(page, '#finding-revised_accounts-2021-22')

  // Jump from missing-accounts finding directly to a single year
  await page
    .locator('#finding-missing_accounts-2020-21')
    .getByRole('link', { name: 'FY 2020-21' })
    .click()
  await assertBelowStickyNav(page, '#year-2020-21')

  const axe = await new AxeBuilder({ page }).analyze()
  expect(
    axe.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([])
})

test('390x844 phone: sticky bar fits on one row and jump targets land below it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const nav = page.getByRole('navigation', { name: 'Page sections' })
  const navFits = await nav.evaluate((el) => {
    const inner = el.firstElementChild
    if (!inner) return false
    return inner.scrollWidth <= inner.clientWidth + 1
  })
  expect(navFits).toBe(true)

  await nav.getByRole('link', { name: 'Findings' }).click()
  await assertBelowStickyNav(page, '#findings')

  await nav.getByRole('link', { name: 'Year by year' }).click()
  await assertBelowStickyNav(page, '#year-by-year')

  await page
    .locator('#year-2020-21')
    .getByRole('link', { name: 'No accounts in this file' })
    .click()
  await assertBelowStickyNav(page, '#finding-missing_accounts-2020-21')

  await page
    .locator('#finding-missing_accounts-2020-21')
    .getByRole('link', { name: 'FY 2020-21' })
    .click()
  await assertBelowStickyNav(page, '#year-2020-21')

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(overflow).toBe(false)
})
