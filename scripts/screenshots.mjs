// Zrzuty ekranu mockupów i aplikacji do porównania wyglądu (SPEC.md, sekcja 3.5).
// Playwright jest instalowany poza projektem, więc nie trafia do package.json.
//
// Użycie: node scripts/screenshots.mjs [plik-mockupu=ścieżka-w-aplikacji ...]
// Przykład: node scripts/screenshots.mjs index.html=/ cart.html=/cart
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const playwrightDir =
  process.env.PLAYWRIGHT_DIR ?? join(homedir(), '.cache', 'comfystore-screenshots')
const baseUrl = process.env.BASE_URL ?? 'http://localhost:5173'
const outDir = resolve(process.env.OUT_DIR ?? join(tmpdir(), 'comfystore-screenshots'))
const mockupDir = resolve(import.meta.dirname, '..', '.docs', 'ui', 'html_mockup')

const widths = [390, 768, 1280]
const themes = { light: 'winter', dark: 'dracula' }

const args = process.argv.slice(2)
const pairs = (args.length ? args : ['index.html=/']).map((arg) => {
  const separator = arg.indexOf('=')
  if (separator < 1) throw new Error(`Expected <mockup.html>=<route>, got "${arg}"`)
  return { mockup: arg.slice(0, separator), route: arg.slice(separator + 1) }
})

const { chromium } = createRequire(join(playwrightDir, 'package.json'))('playwright')

mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch()

const capture = async (name, url, theme, width, isApp) => {
  const page = await browser.newPage({ viewport: { width, height: 800 }, colorScheme: theme })
  const failed = []
  page.on('requestfailed', (request) => failed.push(request.url()))
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 })
  // Mockupy reagują na colorScheme, aplikacja na atrybut data-theme
  if (isApp) {
    await page.evaluate((value) => (document.documentElement.dataset.theme = value), themes[theme])
  }
  await page.evaluate(() => document.fonts.ready)
  // Czekamy na koniec animacji wejścia
  await page.waitForTimeout(1500)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  const file = join(outDir, `${name}-${theme}-${width}.png`)
  await page.screenshot({ path: file, fullPage: true })
  const notes = [overflow && 'horizontal overflow', failed.length && `failed: ${failed.join(' ')}`]
  console.log(file, notes.filter(Boolean).join(', '))
  await page.close()
}

try {
  for (const { mockup, route } of pairs) {
    const name = mockup.replace(/\.html$/, '')
    for (const theme of Object.keys(themes)) {
      for (const width of widths) {
        const mockupUrl = pathToFileURL(join(mockupDir, mockup)).href
        await capture(`${name}-mockup`, mockupUrl, theme, width, false)
        await capture(`${name}-app`, new URL(route, baseUrl).href, theme, width, true)
      }
    }
  }
} finally {
  await browser.close()
}
