// Records the demo video from a running site:
//   node scripts/record-demo.mjs [url] [out-dir]
// Writes a .webm; docs/media holds the mp4 and gif made from it with ffmpeg.

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'https://crontide-cron.vercel.app/').replace(/\/$/, '')
const out = process.argv[3] ?? 'demo-out'
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const scrollTo = (page, selector, offset = 84) =>
  page.evaluate(
    ([s, o]) => {
      const el = document.querySelector(s)
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - o, behavior: 'smooth' })
    },
    [selector, offset],
  )

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const page = await context.newPage()
const open = async (name) => {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
  await pause(700)
  await page.getByRole('button', { name: 'Examples' }).click()
  await pause(1100)
  await page.getByRole('button', { name }).click()
  await page.locator('.verdict').waitFor()
}

await page.goto(url + '/?e=server')
await page.evaluate(() => document.fonts.ready)
await page.locator('.verdict').waitFor()
await pause(3400)

// The year of every job, with the two nights that break the backup.
await scrollTo(page, '#lights')
await pause(5000)

// From a job to its finding.
await page.getByRole('button', { name: 'Finding 3 for first-monday-report' }).click()
await pause(3600)
await scrollTo(page, '#crowds')
await pause(2600)

// The same jobs, fixed.
await open(/The same jobs, fixed/)
await pause(3400)

// Three zones that meet, in another year.
await open(/Teams in three zones/)
await pause(2400)
await scrollTo(page, '#lights')
await pause(3200)
await scrollTo(page, '#findings')
await pause(3000)

await context.close()
await browser.close()
console.log(`video written to ${out}`)
