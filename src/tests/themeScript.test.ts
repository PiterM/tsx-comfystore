import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import html from '../../index.html?raw'
import { setupPersistentStore } from '../store/persistence'
import { selectTheme } from '../store/userSlice'
import { user } from '../test-utils/fixtures/auth'

const source = new DOMParser().parseFromString(html, 'text/html').querySelector('script:not([src])')

// jsdom wykonuje skrypt wstawiony do dokumentu, tak jak przeglądarka przy wczytywaniu
const execute = (code: string) => {
  const script = document.createElement('script')
  script.textContent = code
  document.head.append(script)
  script.remove()
}

const runThemeScript = () => execute(source?.textContent ?? '')

// Skrypt widzi okno jsdom, a kod testowany bezpośrednio zmienne globalne Vitest
const preferSystem = (theme: 'light' | 'dark') => {
  const matches = theme === 'dark'
  execute(
    `window.matchMedia = (query) => ({ matches: ${matches} && query === '(prefers-color-scheme: dark)' })`
  )
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: matches && query === '(prefers-color-scheme: dark)',
  }))
}

const session = JSON.stringify({ user, token: 'fake-token' })
const preferences = (theme: string, owner: string = 'anonymous') =>
  JSON.stringify({ [owner]: { theme, productsLayout: 'grid' } })

type Case = {
  name: string
  system: 'light' | 'dark'
  storage: Record<string, string>
  expected: 'light' | 'dark'
}

const cases: Case[] = [
  { name: 'nothing stored, light system', system: 'light', storage: {}, expected: 'light' },
  { name: 'nothing stored, dark system', system: 'dark', storage: {}, expected: 'dark' },
  {
    name: 'an anonymous preference',
    system: 'light',
    storage: { preferences: preferences('dark') },
    expected: 'dark',
  },
  {
    name: 'a light preference on a dark system',
    system: 'dark',
    storage: { preferences: preferences('light') },
    expected: 'light',
  },
  {
    name: 'the preference of the logged-in user',
    system: 'light',
    storage: { session, preferences: preferences('dark', String(user.id)) },
    expected: 'dark',
  },
  {
    name: 'a user without a preference',
    system: 'light',
    storage: { session, preferences: preferences('dark') },
    expected: 'light',
  },
  {
    name: 'an incomplete session',
    system: 'light',
    storage: {
      session: JSON.stringify({ user: { id: user.id }, token: 'fake-token' }),
      preferences: preferences('dark'),
    },
    expected: 'dark',
  },
  {
    name: 'an incomplete preference',
    system: 'dark',
    storage: { preferences: JSON.stringify({ anonymous: { theme: 'light' } }) },
    expected: 'dark',
  },
  {
    name: 'an unknown theme',
    system: 'light',
    storage: { preferences: preferences('purple') },
    expected: 'light',
  },
  {
    name: 'corrupted JSON',
    system: 'dark',
    storage: { session: '{', preferences: 'not json' },
    expected: 'dark',
  },
  {
    name: 'values of the wrong type',
    system: 'light',
    storage: { session: '"text"', preferences: '5' },
    expected: 'light',
  },
]

beforeEach(() => localStorage.clear())

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  execute('delete window.matchMedia')
  delete document.documentElement.dataset.theme
})

describe('theme script in index.html', () => {
  it('runs before the stylesheets and the app', () => {
    const head = html.slice(0, html.indexOf('</head>'))

    expect(head).toContain('<script>')
    expect(head.indexOf('<script>')).toBeLessThan(head.indexOf('rel="stylesheet"'))
  })

  // Skrypt powiela odczyt ze storage.ts, więc oba muszą dawać ten sam wynik
  it.each(cases)('agrees with the store: $name', ({ system, storage, expected }) => {
    preferSystem(system)
    Object.entries(storage).forEach(([key, value]) =>
      localStorage.setItem(`comfystore:${key}`, value)
    )

    runThemeScript()

    expect(document.documentElement.dataset.theme).toBe(expected === 'dark' ? 'dracula' : 'winter')
    expect(selectTheme(setupPersistentStore().getState())).toBe(expected)
  })

  it('falls back to the system theme when storage is blocked', () => {
    preferSystem('dark')
    localStorage.setItem('comfystore:preferences', preferences('light'))
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    runThemeScript()

    expect(document.documentElement.dataset.theme).toBe('dracula')
  })
})
