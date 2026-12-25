import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2026-12-24T12:00:00')
})

const FIXTURES_DIR = resolve(process.cwd(), 'tests/fixtures')

async function assertHealthyPage(page: Page) {
  const issues = await page.evaluate(() => {
    const text = document.body.innerText
    const hasUndefined = /\bundefined\b/.test(text)
    const hasNaN = /\bNaN\b/.test(text)
    const emptyHeadings = Array.from(
      document.querySelectorAll('h1, h2, h3, h4, h5, h6'),
    )
      .filter((el) => (el.textContent ?? '').trim().length === 0)
      .map((el) => el.tagName)
    const overflow = document.documentElement.scrollWidth > window.innerWidth
    return { hasUndefined, hasNaN, emptyHeadings, overflow }
  })

  expect(issues.hasUndefined, 'page must not render "undefined"').toBe(false)
  expect(issues.hasNaN, 'page must not render "NaN"').toBe(false)
  expect(issues.emptyHeadings, 'headings must not be empty').toEqual([])
  expect(issues.overflow, 'page must not scroll horizontally').toBe(false)

  const axe = await new AxeBuilder({ page }).analyze()
  expect(
    axe.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([])
}

async function clickProblemExample(page: Page, label: string) {
  await page.getByRole('button', { name: 'Open another file' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(
    dialog.getByText('Your file stays on this device. Nothing is uploaded.'),
  ).toBeVisible()
  await dialog.getByRole('button', { name: label }).click()
  await expect(dialog).toBeHidden()
}

test('Row 1: empty file or blank paste shows empty error with sample recovery', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await clickProblemExample(page, 'Empty file')

  await expect(page.getByRole('alert')).toContainText('This file is empty')
  await expect(
    page.getByText('Tarangini Packaging Private Limited'),
  ).toBeHidden()
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await assertHealthyPage(page)

  await page.getByRole('button', { name: 'Load sample file' }).click()
  await expect(
    page.getByRole('heading', { name: 'Tarangini Packaging Private Limited' }),
  ).toBeVisible()
})

test('Row 2: invalid JSON shows message with parser details', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await clickProblemExample(page, 'Broken JSON')

  const alert = page.getByRole('alert')
  await expect(alert).toContainText("This isn't valid JSON")
  await expect(alert).toContainText('Parser message:')
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await assertHealthyPage(page)
})

test('Row 3: JSON of the wrong shape shows expected structure and example', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await clickProblemExample(page, 'Wrong format')

  const alert = page.getByRole('alert')
  await expect(alert).toContainText("doesn't match the expected format")
  await expect(alert).toContainText(
    'The company name and list of filings are missing.',
  )
  await expect(alert).toContainText('"company": "Example Private Limited"')
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await assertHealthyPage(page)
})

test('Row 4: filings: [] shows only company name, No filings yet, and actions', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await clickProblemExample(page, 'No filings yet')

  await expect(
    page.getByRole('heading', { name: 'Deccan Solar Systems Private Limited' }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'No filings yet' }),
  ).toBeVisible()
  await expect(page.getByLabel('Headline figures')).toBeHidden()
  await expect(page.getByLabel('Revenue and profit')).toBeHidden()
  await expect(page.getByLabel('Year by year')).toBeHidden()
  await expect(page.getByLabel('What we found in the data')).toBeHidden()
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await assertHealthyPage(page)
})

test('Row 5: some bad records show story plus top notice linking to separate details', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await clickProblemExample(page, 'Some unreadable records')

  const noticeLink = page
    .getByLabel('Unreadable records notice')
    .getByRole('link', { name: "3 filings couldn't be read" })
  await expect(noticeLink).toBeVisible()
  await noticeLink.click()
  const invalidSection = page.locator('#invalid-filings')
  await expect(invalidSection).toBeFocused()
  await expect(
    invalidSection.getByText('31/02/2023 is not a real date'),
  ).toBeVisible()
  await expect(
    invalidSection.getByText('The loan amount is missing.'),
  ).toBeVisible()
  await expect(invalidSection).not.toContainText('·')
  // Empty finding groups are hidden
  await expect(
    page.getByRole('heading', { name: /Handled for you/ }),
  ).toBeHidden()
  await expect(page.getByRole('heading', { name: /Good to know/ })).toBeHidden()
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await assertHealthyPage(page)
})

test('Row 6: no Accounts filings shows timeline and sentence in place of charts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await clickProblemExample(page, 'No accounts yet')

  await expect(
    page.getByText('No accounts filings are on record yet to chart.'),
  ).toBeVisible()
  await expect(
    page.getByText('Revenue and profit charts use different rupee scales.'),
  ).toBeHidden()
  await expect(page.getByLabel('Headline figures')).toBeHidden()
  await expect(page.getByLabel('Year by year')).toBeVisible()
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await assertHealthyPage(page)
})

test('Row 7: unknown unit or non-number revenue/profit keeps year, omits from charts, flags finding', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await clickProblemExample(page, 'Unreadable accounts figures')

  await expect(
    page.getByRole('heading', {
      name: 'Unreadable accounts figures for FY 2022-23',
    }),
  ).toBeVisible()
  const ledgerRow = page.locator('#year-2022-23')
  await expect(ledgerRow).toContainText('Figures unreadable')
  await expect(ledgerRow).not.toContainText('No accounts in this file')
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await assertHealthyPage(page)
})

test('Row 8: one year only renders story and charts cleanly', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await clickProblemExample(page, 'One year only')

  await expect(
    page.getByRole('heading', { name: 'Revenue was ₹68.5 L in FY 2024-25' }),
  ).toBeVisible()
  await expect(page.getByText('It made a profit in FY 2024-25.')).toBeVisible()
  await expect(
    page.getByText('Annual return for FY 2024-25 is not in this file.'),
  ).toBeVisible()
  await expect(
    page.getByLabel('Headline figures').getByText('Revenue growth'),
  ).toBeHidden()
  await expect(page.getByRole('radio', { name: 'Likely reading' })).toBeHidden()
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await assertHealthyPage(page)
})

test('Row 9a: 5,000 filings stay responsive with collapsed lists and measurable load time', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  const filePath = resolve(FIXTURES_DIR, '5000-filings.json')
  await page.getByRole('button', { name: 'Open another file' }).click()
  const input = page.getByLabel('Choose JSON file')

  const start = Date.now()
  await input.setInputFiles(filePath)
  await expect(
    page.getByRole('heading', {
      name: 'Kaveri Logistics and Cold Chain Private Limited',
    }),
  ).toBeVisible()
  const elapsedMs = Date.now() - start
  console.log(`[perf] 5,000-filing browser load + render: ${elapsedMs} ms`)

  await expect(
    page.getByText(/Show .* more filings in FY 2024-25/).first(),
  ).toBeVisible()
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await assertHealthyPage(page)
})

test('Row 9b: 40 years scroll charts inside their own box and links open collapsed years', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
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
  const chartScrollsInternally = await chartBox.evaluate(
    (el) => el.scrollWidth > el.clientWidth,
  )
  expect(chartScrollsInternally).toBe(true)

  const earlierYears = page.locator('#earlier-years')
  await expect(earlierYears).not.toHaveAttribute('open', '')

  // Clicking a missing-accounts link targeting FY 1991-92 opens collapsed earlier years first
  await page
    .locator('#finding-missing_accounts-1991-92')
    .getByRole('link', { name: 'Jump to FY 1991-92' })
    .click()
  await expect(earlierYears).toHaveAttribute('open', '')
  await expect(page.locator('#year-1991-92')).toBeFocused()
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await expect(
    page
      .getByTestId('mobile-charts')
      .getByText('Show 30 earlier years')
      .first(),
  ).toBeVisible()
  await assertHealthyPage(page)
})

test('Row 10: 200-character names wrap without overflowing', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await clickProblemExample(page, 'Very long names')
  const headingSize = await page
    .locator('#company-name')
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  expect(headingSize).toBeLessThan(30)
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await assertHealthyPage(page)
})

test('Row 11: over 5 MB file is refused, stating actual size and limit', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await clickProblemExample(page, 'File over 5 MB')

  const alert = page.getByRole('alert')
  await expect(alert).toContainText('This file is too large')
  await expect(alert).toContainText('5 MB')
  await assertHealthyPage(page)

  await page.setViewportSize({ width: 360, height: 800 })
  await assertHealthyPage(page)
})

test('open-file dialog accepts pasted JSON and drag-and-drop with screen-reader status', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  // Paste JSON flow and verify all 12 example buttons fit without scrolling at 1440x900
  await page.getByRole('button', { name: 'Open another file' }).click()
  const lastExampleBox = await page
    .getByRole('dialog')
    .getByRole('button', { name: 'File over 5 MB' })
    .boundingBox()
  expect(lastExampleBox).not.toBeNull()
  expect(
    (lastExampleBox?.y ?? 0) + (lastExampleBox?.height ?? 0),
  ).toBeLessThanOrEqual(900)
  await page.getByLabel('Or paste JSON').fill(
    JSON.stringify({
      company: 'Pasted Co Private Limited',
      filings: [
        {
          id: 'P1',
          form: 'Incorporation',
          filed: '2023-05-01',
          financial_year: null,
          directors: ['Asha Nair'],
          capital_inr: 100000,
        },
      ],
    }),
  )
  await page.getByRole('button', { name: 'Load pasted JSON' }).click()
  await expect(
    page.getByRole('heading', { name: 'Pasted Co Private Limited' }),
  ).toBeVisible()
  await expect(page.getByRole('status')).toContainText(
    'Loaded Pasted Co Private Limited with 1 filing.',
  )

  // Drag-and-drop flow
  const raw = readFileSync(resolve(FIXTURES_DIR, '40-years.json'), 'utf8')
  await page.getByRole('button', { name: 'Open another file' }).click()
  const dataTransfer = await page.evaluateHandle((text) => {
    const dt = new DataTransfer()
    dt.items.add(new File([text], 'dropped.json', { type: 'application/json' }))
    return dt
  }, raw)
  await page.getByTestId('file-drop-zone').dispatchEvent('drop', {
    dataTransfer,
  })
  await expect(
    page.getByRole('heading', {
      name: 'Narmada Foundry and Engineering Works Limited',
    }),
  ).toBeVisible()
})
