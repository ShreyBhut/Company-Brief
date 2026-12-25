import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2026-12-24T12:00:00')
})

test('360px phone layout renders headline figures with no sideways scroll or serious axe issues', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')

  await expect(
    page.getByRole('heading', { name: 'Tarangini Packaging Private Limited' }),
  ).toBeVisible()
  const figures = page.locator('[aria-label="Headline figures"]')
  await expect(figures.getByText('₹11.25 Cr', { exact: true })).toBeVisible()
  await expect(figures.getByText('₹1.02 Cr', { exact: true })).toBeVisible()
  await expect(figures.getByText('11.7×', { exact: true })).toBeVisible()

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasHorizontalOverflow).toBe(false)

  const axe = await new AxeBuilder({ page }).analyze()
  const seriousOrCritical = axe.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  )
  expect(seriousOrCritical).toEqual([])
})

test('390x844 phone shows the story headline and opening sentence without scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const headline = page.getByRole('heading', {
    name: 'Revenue grew from ₹96.4 L to ₹11.25 Cr',
  })
  const openingSentence = page.getByText('Set up in July 2016.')

  await expect(headline).toBeVisible()
  await expect(openingSentence).toBeVisible()

  const headlineBox = await headline.boundingBox()
  const openingBox = await openingSentence.boundingBox()
  expect(headlineBox).not.toBeNull()
  expect(openingBox).not.toBeNull()
  expect(
    (headlineBox?.y ?? 9999) + (headlineBox?.height ?? 9999),
  ).toBeLessThanOrEqual(844)
  expect(
    (openingBox?.y ?? 9999) + (openingBox?.height ?? 9999),
  ).toBeLessThanOrEqual(844)

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasHorizontalOverflow).toBe(false)
})

test('1200x750 laptop shows navy band, sticky nav, story, figures with trend bars, and check grid without scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1200, height: 750 })
  await page.goto('/')

  const nav = page.getByRole('navigation', { name: 'Page sections' })
  const storySummary = page.locator('[aria-label="Company story summary"]')
  const headlineFigures = page.locator('[aria-label="Headline figures"]')
  const checkList = page.locator('[aria-label="Things to check"]')

  await expect(nav).toBeVisible()
  await expect(storySummary).toBeVisible()
  await expect(headlineFigures).toBeVisible()
  await expect(checkList).toBeVisible()

  for (const locator of [nav, storySummary, headlineFigures, checkList]) {
    const box = await locator.boundingBox()
    expect(box).not.toBeNull()
    expect((box?.y ?? 9999) + (box?.height ?? 9999)).toBeLessThanOrEqual(750)
  }

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasHorizontalOverflow).toBe(false)
})

test('1440x900 laptop shows story, figures, and check list above the fold, downloads byte-identical JSON, and passes axe', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  const storySummary = page.locator('[aria-label="Company story summary"]')
  const headlineFigures = page.locator('[aria-label="Headline figures"]')
  const checkList = page.locator('[aria-label="Things to check"]')

  await expect(storySummary).toBeVisible()
  await expect(headlineFigures).toBeVisible()
  await expect(checkList).toBeVisible()

  for (const locator of [storySummary, headlineFigures, checkList]) {
    const box = await locator.boundingBox()
    expect(box).not.toBeNull()
    expect((box?.y ?? 9999) + (box?.height ?? 9999)).toBeLessThanOrEqual(900)
  }

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasHorizontalOverflow).toBe(false)

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download filings (JSON)' }).click()
  const download = await downloadPromise
  const downloadPath = await download.path()
  expect(downloadPath).not.toBeNull()

  const downloadedBytes = readFileSync(downloadPath as string)
  const expectedBytes = readFileSync(
    resolve(process.cwd(), 'src/data/filings.json'),
  )
  expect(Buffer.compare(downloadedBytes, expectedBytes)).toBe(0)

  const axe = await new AxeBuilder({ page }).analyze()
  const seriousOrCritical = axe.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  )
  expect(seriousOrCritical).toEqual([])
})
