// Porównanie aplikacji z makietami (SPEC.md, sekcja 3.5). API jest podstawione danymi z makiet,
// więc nic nie trafia na serwer. Playwright jest instalowany poza projektem.
//
// Użycie (aplikacja musi już działać):
//   node scripts/screenshots.mjs [nazwa-stanu ...]    porównanie piksel po pikselu
//   node scripts/screenshots.mjs --overflow [...]      szukanie poziomych suwaków
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { apiReply, readMockup, STATES, storageFor } from './mockup-states.mjs'

const playwrightDir =
  process.env.PLAYWRIGHT_DIR ?? join(homedir(), '.cache', 'comfystore-screenshots')
const baseUrl = process.env.BASE_URL ?? 'http://localhost:5173'
const outDir = resolve(process.env.OUT_DIR ?? join(tmpdir(), 'comfystore-screenshots'))
const mockupDir = resolve(import.meta.dirname, '..', '.docs', 'ui', 'html_mockup')

const WIDTHS = [390, 768, 1280]
const THEMES = ['light', 'dark']
// Suwaków szuka się gęsto, bo chowają się między szerokościami z porównań
const SWEEP = Array.from({ length: (1440 - 320) / 8 + 1 }, (_, index) => 320 + index * 8)
const API_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': '*',
}

// Kolory tekstu celowo różnią się od makiet (SPEC.md 3.6). Do porównania aplikacja dostaje te
// z makiet, żeby wszystko inne nadal zgadzało się co do piksela. Kontrastu pilnuje test
// src/themeContrast.test.ts.
const MOCKUP_TEXT_COLORS = `:root, [data-theme], .bg-accent {
  --text-surface: #8b8680 !important;
  --text-secondary: #c9a84c !important;
}`

const args = process.argv.slice(2)
const isOverflowRun = args.includes('--overflow')
const names = args.filter((arg) => arg !== '--overflow')
const all = STATES.map((state) => ({ ...state, name: state.name ?? state.mockup }))
const unknown = names.filter((name) => !all.some((state) => state.name === name))
if (unknown.length) throw new Error(`Unknown state: ${unknown.join(', ')}`)
const states = names.length ? all.filter((state) => names.includes(state.name)) : all

const { chromium } = createRequire(join(playwrightDir, 'package.json'))('playwright')
const browser = await chromium.launch()
// Zdjęcia pobierane raz: obie strony dostają te same bajty
const images = new Map()

const openContext = async (theme, width) => {
  const context = await browser.newContext({
    viewport: { width, height: 800 },
    colorScheme: theme,
    timezoneId: 'UTC',
  })
  await context.route(/picsum\.photos/, async (route) => {
    const url = route.request().url()
    if (!images.has(url)) {
      const response = await route.fetch()
      images.set(url, {
        body: await response.body(),
        contentType: response.headers()['content-type'],
      })
    }
    await route.fulfill(images.get(url))
  })
  return context
}

const settle = async (page) => {
  await page.evaluate(async () => {
    await document.fonts.ready
    // Zdjęcia poniżej ekranu czekałyby na przewinięcie
    for (const image of document.images) image.loading = 'eager'
    await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => {})))
  })
  await page.waitForTimeout(300)
}

const mockupUrl = (name) => pathToFileURL(join(mockupDir, `${name}.html`)).href

const openMockup = async (context, state) => {
  const page = await context.newPage()
  const open = (name) => page.goto(mockupUrl(name), { waitUntil: 'networkidle', timeout: 90000 })

  const lines = state.linesFrom
    ? (await open(state.linesFrom), (await page.evaluate(readMockup)).lines)
    : null
  await open(state.mockup)
  const data = await page.evaluate(readMockup)
  if (state.prepare) await page.evaluate(state.prepare)
  await settle(page)

  return { page, data: lines ? { ...data, lines } : data }
}

const openApp = async (context, state, data, theme, errors) => {
  await context.addInitScript(
    (entries) => {
      if (!location.protocol.startsWith('http') || sessionStorage.getItem('prepared')) return
      sessionStorage.setItem('prepared', 'yes')
      for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value)
    },
    storageFor(data, theme, state.layout ?? 'grid')
  )

  const page = await context.newPage()
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type()))
      errors.add(`${state.name}: ${message.text()}`)
  })
  await page.route(/onrender\.com\/api\//, (route) => {
    // Poza odczytami wszystko dostaje pustą odpowiedź i nie wychodzi do sieci
    if (route.request().method() !== 'GET') {
      return route.fulfill({ status: 204, headers: API_HEADERS })
    }
    const json = apiReply(data, new URL(route.request().url()))
    return route.fulfill({ status: 200, headers: API_HEADERS, json })
  })

  const path = typeof state.path === 'function' ? state.path(data) : state.path
  await page.goto(new URL(path, baseUrl).href, { waitUntil: 'networkidle', timeout: 90000 })
  await page.waitForSelector('main :is(h1, h2)')
  // Wybór użytkownika widoczny na makiecie
  if (data.detail) await page.selectOption('main select', data.detail.amount)
  // Przycisk narzędzi deweloperskich React Query nie jest częścią aplikacji
  await page.addStyleTag({ content: '.tsqd-parent-container { display: none !important }' })
  await page.addStyleTag({ content: MOCKUP_TEXT_COLORS })
  await settle(page)
  return page
}

// Liczy różniące się piksele; porównanie w przeglądarce, żeby nie dodawać zależności
const countDifferences = (page, shots) =>
  page.evaluate(
    async (sources) => {
      const [a, b] = await Promise.all(
        sources.map(async (source) => {
          const image = new Image()
          image.src = source
          await image.decode()
          const canvas = new OffscreenCanvas(image.width, image.height)
          const context = canvas.getContext('2d')
          context.drawImage(image, 0, 0)
          const { data } = context.getImageData(0, 0, image.width, image.height)
          return { data, size: `${image.width}x${image.height}`, width: image.width }
        })
      )
      if (a.size !== b.size) return `size ${a.size} vs ${b.size}`

      let count = 0
      let first = null
      for (let i = 0; i < a.data.length; i += 4) {
        // Różnica o 1-2 stopnie to szum wygładzania, niewidoczny dla oka
        if ([0, 1, 2].every((c) => Math.abs(a.data[i + c] - b.data[i + c]) <= 2)) continue
        count += 1
        first ??= `${(i / 4) % a.width},${Math.floor(i / 4 / a.width)}`
      }
      return count ? `${count} px from ${first}` : null
    },
    shots.map((shot) => `data:image/png;base64,${shot.toString('base64')}`)
  )

const openMenu = async (page) => {
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.mouse.move(0, 700)
}

// Każda strona ma własny kontekst i jest zdejmowana od razu po przygotowaniu.
// Chromium potrafi mimo to inaczej wygładzić tekst: pojedynczą różnicę warto sprawdzić ponownie.
const compareState = async (state, theme, width, errors) => {
  const shoot = async (page) => {
    if (state.openMenu) await openMenu(page)
    return page.screenshot({ fullPage: true, animations: 'disabled' })
  }

  const mockupContext = await openContext(theme, width)
  const { page: mockup, data } = await openMockup(mockupContext, state)
  const shots = [await shoot(mockup)]
  await mockupContext.close()

  const appContext = await openContext(theme, width)
  const app = await openApp(appContext, state, data, theme, errors)
  shots.push(await shoot(app))
  const difference = await countDifferences(app, shots)
  await appContext.close()

  return { difference, shots }
}

const compare = async (errors) => {
  mkdirSync(outDir, { recursive: true })
  const accepted = new Set()
  const failed = []

  for (const state of states) {
    const row = []
    for (const theme of THEMES) {
      for (const width of state.widths ?? WIDTHS) {
        const { difference, shots } = await compareState(state, theme, width, errors)
        const label = `${theme[0]}${width}`

        const rule = difference && state.accept?.find(({ when }) => when({ theme, width }))
        if (rule) accepted.add(`${state.name}: ${rule.reason}`)
        if (difference) {
          const base = join(outDir, `${state.name}-${theme}-${width}`)
          writeFileSync(`${base}-mockup.png`, shots[0])
          writeFileSync(`${base}-app.png`, shots[1])
          if (!rule) failed.push(`${state.name} ${label}: ${difference} (${base}-*.png)`)
        }
        row.push(`${label} ${!difference ? 'same' : rule ? 'accepted' : 'DIFFERS'}`)
      }
    }
    console.log(state.name.padEnd(26), row.join(' | '))
  }

  console.log('\nText colors were set to the mockup values for the comparison (SPEC.md 3.6).')
  if (accepted.size) console.log(`\nAccepted differences:\n  ${[...accepted].join('\n  ')}`)
  console.log(
    failed.length ? `\nDifferences:\n  ${failed.join('\n  ')}` : '\nNo other differences.'
  )
  return failed.length
}

// Długie słowa w danych z API i długa nazwa użytkownika
const stretch = (data) => {
  const long = (value) => `${value} ${'Unbreakable'.repeat(4)}`
  const product = (item) =>
    item && { ...item, title: long(item.title), company: long(item.company) }
  return {
    ...data,
    username: data.username && 'username'.repeat(8),
    products: data.products.map(product),
    detail: product(data.detail),
    lines: data.lines.map(product),
    orders: data.orders.map(({ id, attributes }) => ({
      id,
      attributes: { ...attributes, name: long(attributes.name), address: long(attributes.address) },
    })),
  }
}

const findOverflow = async (errors) => {
  const failed = []

  // Otwarte menu nie zmienia układu strony pod nim
  for (const state of states.filter(({ openMenu }) => !openMenu)) {
    for (const [kind, change] of [
      ['mockup data', (data) => data],
      ['long words', stretch],
    ]) {
      const mockupContext = await openContext('light', 1440)
      const { data } = await openMockup(mockupContext, state)
      await mockupContext.close()
      const context = await openContext('light', 1440)
      const app = await openApp(context, state, change(data), 'light', errors)

      const found = []
      for (const width of SWEEP) {
        await app.setViewportSize({ width, height: 800 })
        const problem = await app.evaluate(() => {
          if (document.documentElement.scrollWidth > innerWidth) return 'page'
          const box = Array.from(document.querySelectorAll('body *')).find(
            (element) =>
              ['auto', 'scroll'].includes(getComputedStyle(element).overflowX) &&
              element.clientWidth > 0 &&
              element.scrollWidth > element.clientWidth + 1
          )
          return box ? `inside <${box.tagName.toLowerCase()} class="${box.className}">` : null
        })
        if (problem) found.push({ width, problem })
      }

      const summary = found.length
        ? `${found.length} widths from ${found[0].width} to ${found.at(-1).width}: ${found[0].problem}`
        : 'none'
      console.log(state.name.padEnd(26), kind.padEnd(12), summary)
      if (found.length) failed.push(`${state.name} (${kind})`)
      await context.close()
    }
  }

  console.log(
    failed.length
      ? `\nHorizontal scrolling in: ${failed.join(', ')}`
      : `\nNo horizontal scrolling at ${SWEEP.length} widths from 320 to 1440 px.`
  )
  return failed.length
}

const errors = new Set()
let problems = 0
try {
  problems = await (isOverflowRun ? findOverflow : compare)(errors)
} finally {
  await browser.close()
}
console.log(errors.size ? `\nConsole:\n  ${[...errors].join('\n  ')}` : '\nConsole: clean')
process.exitCode = problems || errors.size ? 1 : 0
