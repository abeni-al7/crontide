// Captures the states the finish review looks at:
//   node scripts/capture.mjs [url] [out-dir]  (PW_CHANNEL=chrome uses the installed Chrome)

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'http://localhost:5280/').replace(/\/$/, '')
const out = process.argv[3] ?? '.impeccable/review'
const errors = []
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL })

async function page(width, height, path = '/?e=server') {
  const p = await browser.newPage({ viewport: { width, height } })
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await p.goto(url + path)
  await p.addStyleTag({ content: '.topbar { position: static !important; }' }).catch(() => {})
  await p.evaluate(() => document.fonts.ready)
  await p.locator('.verdict').waitFor({ timeout: 20000 })
  await p.waitForTimeout(400)
  return p
}

const shot = (p, name, opts = {}) => p.screenshot({ path: `${out}/${name}.png`, ...opts })
const part = (p, sel, name) => p.locator(sel).screenshot({ path: `${out}/${name}.png` })
const overflow = {}
const measure = async (p, name) => (overflow[name] = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))

await Promise.all([
  (async () => {
    const d = await page(1440, 900)
    await shot(d, 'desktop')
    await shot(d, 'desktop-full', { fullPage: true })
    await part(d, '#lights', 'desktop-lights')
    await d.getByRole('button', { name: 'Examples' }).click()
    await shot(d, 'desktop-examples')
  })(),
  ...['fixed', 'zones'].map(async (id) => shot(await page(1440, 900, `/?e=${id}`), `desktop-${id}`, { fullPage: true })),
  (async () => {
    const p = await page(1440, 900)
    await p.locator('#crontab-input').fill('')
    await p.locator('.empty-state').waitFor()
    await shot(p, 'desktop-empty')
    await p.locator('#crontab-input').fill('CRON_TZ=Europe/Berln\n30 25 * * * /usr/local/bin/backup\n0 0 * * /opt/cleanup.sh\n*/0 * * * * /opt/sync.sh\n')
    await p.locator('.empty-state .problems').waitFor()
    await shot(p, 'desktop-problems')
  })(),
  (async () => {
    const t = await page(1024, 768)
    await shot(t, 'tablet', { fullPage: true })
    await measure(t, 'tablet')
  })(),
  (async () => {
    const m = await page(390, 844)
    await shot(m, 'mobile')
    await shot(m, 'mobile-full', { fullPage: true })
    await part(m, '#lights', 'mobile-lights')
    await measure(m, 'mobile')
  })(),
  (async () => measure(await page(320, 640), 'small'))(),
])

await browser.close()
console.log(JSON.stringify({ errors, overflow }))
