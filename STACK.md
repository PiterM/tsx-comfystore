# STACK.md — React + Vite + TypeScript + RTK + React Router

# + TDD Boilerplate Specification

## 1. Role & Goal

You are a senior frontend developer specializing in configuring modern React
projects based on Vite. Your task: generate a **complete, ready-to-run**
React.js + TypeScript boilerplate powered by Vite, styled with Tailwind CSS,
linted with ESLint + Prettier, hooked into Husky + lint-staged, and set up
for **Test-Driven Development (TDD)** with a working first test.

This is a **clean starting point** for a new product. Do not add any
libraries beyond the ones explicitly listed below. Package manager: **npm**.

---

## 2. Tech Stack

| Tool                           | Version                     | Purpose                                                                         |
| ------------------------------ | --------------------------- | ------------------------------------------------------------------------------- |
| Vite                           | v8.x                        | Build tool / dev server                                                         |
| React                          | v19.x                       | UI library                                                                      |
| axios                          | v1.20.x                     | Promise-based HTTP client                                                       |
| dayjs                          | v1.11.x                     | Lightweight date/time library (Moment.js-compatible API)                        |
| @reduxjs/toolkit               | v2.12.x                     | Official, opinionated Redux state-management toolset                            |
| react-redux                    | v9.3.x                      | Official React bindings for Redux                                               |
| @tanstack/react-query          | v5.102.x                    | Async server-state fetching, caching & synchronization                          |
| @tanstack/react-query-devtools | v5.101.x                    | DevTools panel for TanStack Query (auto-excluded from prod builds)              |
| react-icons                    | v5.7.x                      | Popular icon packs (Fa, Md, Bs, ...) as React components                        |
| react-router                   | v8.3.x                      | Client-side routing in **Data mode** (`createBrowserRouter` + `RouterProvider`) |
| react-toastify                 | v11.1.x                     | Toast / notification components                                                 |
| TypeScript                     | v6.x                        | Static typing                                                                   |
| ESLint                         | v8.x (legacy config format) | Linting — recommended rules of ESLint, TypeScript, React and React Hooks        |
| @typescript-eslint/parser      | v8.x                        | Lets ESLint parse `.ts` / `.tsx` syntax                                         |
| @typescript-eslint/eslint-plugin | v8.x                      | TypeScript-aware lint rules                                                     |
| eslint-plugin-react-hooks      | v7.x                        | Rules of Hooks, effect dependencies and React Compiler checks                   |
| eslint-config-prettier         | latest                      | Disables ESLint formatting rules that conflict with Prettier                    |
| Prettier                       | latest                      | Code formatting                                                                 |
| prettier-plugin-tailwindcss    | v0.8.1                      | Automatically sorts Tailwind CSS classes in a consistent order                  |
| Tailwind CSS                   | v4.3.x                      | Utility-first styling                                                           |
| @tailwindcss/vite              | v4.3.x                      | Tailwind's official Vite plugin (CSS processing, no PostCSS needed)             |
| daisyUI                        | latest (v5)                 | Tailwind component-class library, themes: `winter`, `dracula`                   |
| Vitest                         | latest (v5)                 | Unit test runner (TDD), Vite-native                                             |
| @testing-library/react         | v16.x                       | Rendering components in tests                                                   |
| @testing-library/jest-dom      | latest                      | DOM matchers (`toBeInTheDocument`, etc.)                                        |
| jsdom                          | latest                      | DOM environment for Vitest                                                      |
| Husky                          | v9                          | Git hooks                                                                       |
| lint-staged                    | latest                      | Run linters/formatters on staged files only                                     |

No Airbnb/Standard ESLint config. No state/routing libraries beyond
Redux Toolkit + React Redux and React Router (see table above), and no
extra UI component kits beyond daisyUI. No leftover default Vite content
(no logo, no counter, no default CSS demo styles).

---

## 3. TypeScript version: pinned to v6, not v7

This boilerplate targets **TypeScript 6** (`typescript@^6.0.0`), the
last release before TypeScript 7.0's Go-based rewrite. TypeScript 7
does not yet expose the old programmatic compiler API that tools such
as `@typescript-eslint/parser` depend on to parse `.ts`/`.tsx` files,
so pairing `typescript@^7` with the current `@typescript-eslint/parser`
release is not viable without a compatibility-alias bridge — see
`PLAN.md` for the full account of that bridge, why it was abandoned,
and the reasoning behind pinning to v6 instead.

`typescript` is a single, plain dependency here (no aliasing, no
`overrides` block) — `tsc`, `tsc -b`, and `@typescript-eslint/parser`
all resolve the same TypeScript 6 install with no special handling
required.

---

## 4. Directory Structure

```
project-root/
├── .husky/
│   └── pre-commit
├── public/
├── src/
│   ├── test/
│   │   └── setup.ts
│   ├── App.tsx
│   ├── App.test.tsx
│   ├── main.tsx
│   ├── index.css
│   └── vite-env.d.ts
├── .eslintrc.cjs
├── .gitignore
├── .lintstagedrc.json
├── .prettierrc
├── .prettierignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## 5. Full File Contents

### `package.json`

```json
{
  "name": "tsx-comfystore",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "tsc -b --noEmit",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "format": "prettier --write .",
    "test": "vitest",
    "test:run": "vitest run",
    "prepare": "husky"
  },
  "dependencies": {
    "react": "^19.2.8",
    "react-dom": "^19.2.8",
    "axios": "^1.20.0",
    "dayjs": "^1.11.23",
    "@reduxjs/toolkit": "^2.12.0",
    "react-redux": "^9.3.0",
    "@tanstack/react-query": "^5.102.8",
    "@tanstack/react-query-devtools": "^5.101.4",
    "react-icons": "^5.7.0",
    "react-router": "^8.3.1",
    "react-toastify": "^11.1.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^6.1.1",
    "vite": "^8.2.2",
    "typescript": "^6.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@types/node": "^26.5.0",
    "eslint": "^8.57.0",
    "eslint-plugin-react": "^7.37.2",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-config-prettier": "^10.1.8",
    "@typescript-eslint/eslint-plugin": "^8.74.0",
    "@typescript-eslint/parser": "^8.0.0",
    "prettier": "^3.4.2",
    "prettier-plugin-tailwindcss": "^0.8.1",
    "tailwindcss": "^4.3.3",
    "@tailwindcss/vite": "^4.3.3",
    "daisyui": "^5.7.37",
    "vitest": "^5.0.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/dom": "^10.4.1",
    "@testing-library/jest-dom": "^7.0.1",
    "jsdom": "^30.0.1",
    "husky": "^9.1.7",
    "lint-staged": "^17.5.0"
  }
}
```

> **Why `typescript` is pinned to `^6.0.0`:** see Section 3 and
> `PLAN.md`. TypeScript 6 is a plain, unaliased dependency — `tsc` and
> `@typescript-eslint/parser` both resolve the same install with no
> `overrides` block and no ERESOLVE.
>
> **Why `react-router` is pinned to `^8.3.1`, not `react-router-dom`:**
> since v7, `react-router-dom` only re-exports `react-router` — new
> projects should depend on `react-router` directly. React Router v8
> (released June 2026) is **ESM-only** and requires **Node 22.22+**
> (already satisfied here — see `@types/node@^26.5.0`), **React 19+**
> (satisfied), and marks v6 as End of Life. This boilerplate wires it up
> in **Data mode** (`createBrowserRouter` + `<RouterProvider>`), not
> framework mode — no `@react-router/dev`, no file-based routing, and no
> change to `vite.config.ts` or `package.json` beyond the dependency
> itself; Data mode is just a different set of exports from the same
> `react-router` package (per Section 8). Route objects can freely use
> `children`, `Component`, `ErrorBoundary`, `middleware`, `loader`, and
> `action` — these are plain properties of the route object, already
> available with this install.
>
> **Why `@tanstack/react-query-devtools` is a `dependencies` entry, not
> `devDependencies`:** the package strips itself from production builds
> automatically based on `NODE_ENV` (no manual tree-shaking needed) —
> see the official Devtools docs. Keeping it in `devDependencies`
> instead risks a broken `vite build` on CI/deploy setups that run
> `npm ci --omit=dev` before building.
>
> `@testing-library/dom` is listed explicitly because
> `@testing-library/react` needs it as a peer dependency and does not
> pull it in on its own.

> **Why ESLint is pinned to `^8.57.0`:** ESLint v9 defaults to the new
> flat-config format (`eslint.config.js`), while this spec requires the
> classic `.eslintrc.cjs` format for a straightforward
> `eslint:recommended` + `plugin:react` composition. Pinning to v8 avoids
> flat-config migration friction entirely.

> **Why `prettier-plugin-tailwindcss` is pinned to `^0.8.1`:** this
> release line auto-detects Tailwind CSS v4 (no separate `tailwindConfig`
> option needed, unlike the v3-era setup) and matches the `tailwindcss@^4.3.3`
> version used in this boilerplate. The plugin only sorts classes when it
> is registered in `.prettierrc`'s `"plugins"` array (see Section 5,
> `.prettierrc`) — installing the package alone is not enough.

> **Why `@tailwindcss/postcss` + `postcss` were dropped in favor of
> `@tailwindcss/vite`:** this is a Vite project, and Tailwind's official
> guidance is to use its dedicated Vite plugin instead of the PostCSS
> plugin when Vite is already the build tool — it's faster and needs no
> `postcss.config.js` at all. Running both integrations side by side
> would be redundant and can conflict, so the PostCSS-based setup is
> fully replaced, not supplemented. See `vite.config.ts` in Section 5.

> **Why `daisyui` is pinned to `^5.7.37`:** daisyUI 5 is the release
> line built for Tailwind CSS v4's CSS-first plugin architecture (no
> more `require('daisyui')` in a JS config); daisyUI 4 and earlier only
> support Tailwind CSS v3 and would not work with this boilerplate.
> Configuration (including the `winter` and `dracula` themes) lives in
> `src/index.css` via the `@plugin "daisyui"` directive — see Section 5.

---

### `vite.config.ts`

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Konfiguracja Vite + Vitest dla projektu React z TypeScriptem
// "defineConfig" pochodzi z "vitest/config", żeby pole "test" było poprawnie typowane
// "tailwindcss()" to oficjalny plugin Vite dla Tailwind CSS v4 - zastępuje
// konfigurację przez PostCSS (nie jest potrzebny postcss.config.js)
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
```

> This project uses `vite.config.ts` (TypeScript), consistent with the
> rest of the boilerplate — `@tailwindcss/vite` works identically
> whether the config file is `.ts` or `.js`.

---

### `tsconfig.json`

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

---

### `tsconfig.app.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,

    "types": ["vitest/globals", "@testing-library/jest-dom/vitest"]
  },
  "include": ["src"]
}
```

> `moduleResolution: "bundler"` and an `ES2022`+ target are used because
> that's the resolution mode Vite itself expects — it matches how Vite
> actually resolves and bundles modules, unlike the legacy `node10` mode.

---

### `tsconfig.node.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true,
    "types": ["node"]
  },
  "include": ["vite.config.ts"]
}
```

---

### `.eslintrc.cjs`

```js
module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    // Zastępuje reguły bazowe, które nie rozumieją TypeScriptu (np. "no-unused-vars")
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'prettier',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
    project: './tsconfig.app.json',
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
  ignorePatterns: ['dist', 'node_modules', '*.config.js', '*.config.ts'],
  rules: {
    // React 19 nie wymaga importu React w zakresie pliku JSX
    'react/react-in-jsx-scope': 'off',
    // propTypes nie mają sensu w projekcie z TypeScriptem - typy pilnuje kompilator
    'react/prop-types': 'off',
  },
}
```

> The rule sets are the recommended ones, without type-aware TypeScript rules. Prettier
> conflicts are disabled by `eslint-config-prettier`, which stays last.

---

### `.prettierrc`

```json
{
  "semi": false,
  "singleQuote": true,
  "trailingComma": "es5",
  "tabWidth": 2,
  "printWidth": 100,
  "arrowParens": "always",
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

> The `"plugins"` array is what actually activates class sorting —
> `prettier-plugin-tailwindcss` must be listed here, not just installed
> as a dependency. It is currently the only Prettier plugin in this
> boilerplate; if more plugins are ever added, this one should stay
> **last** in the array, per the plugin's own documentation.

---

### `.prettierignore`

```
node_modules
dist
coverage
package-lock.json
.husky
```

---

### `tailwind.config.js`

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

> `plugins` stays empty here deliberately — in Tailwind CSS v4, daisyUI
> is registered via the `@plugin "daisyui"` directive in `src/index.css`
> (CSS-first config), not via `require('daisyui')` in this file the way
> Tailwind v3 setups did it.

---

### `src/index.css`

```css
@import 'tailwindcss';
@plugin 'daisyui' {
  themes:
    winter --default,
    dracula;
}
```

> `winter` is set as the default theme (applied automatically, no
> `data-theme` attribute needed); `dracula` is bundled and ready to use
> by setting `data-theme="dracula"` on `<html>` (or any ancestor
> element) — e.g. `<html lang="en" data-theme="dracula">` in
> `index.html`, or toggled at runtime from React. Only these two themes
> are built into the CSS bundle; daisyUI's other ~33 built-in themes are
> excluded to keep output size down.

---

### `src/vite-env.d.ts`

```ts
/// <reference types="vite/client" />
```

---

### `src/main.tsx`

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Punkt wejścia aplikacji React
const rootElement = document.getElementById('root') as HTMLElement

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

---

### `src/App.tsx`

```tsx
// Główny komponent aplikacji - jedyna treść to komunikat powitalny
const App = () => {
  return (
    <div className='flex min-h-screen items-center justify-center'>
      <h1 className='text-3xl font-bold'>Hello world!</h1>
    </div>
  )
}

export default App
```

---

### `src/App.test.tsx`

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

// Pierwszy test TDD - weryfikuje, że komponent wyświetla komunikat powitalny
describe('App', () => {
  it('renders the "Hello world!" message', () => {
    render(<App />)

    expect(screen.getByText('Hello world!')).toBeInTheDocument()
  })
})
```

---

### `src/test/setup.ts`

```ts
import '@testing-library/jest-dom/vitest'

// Globalna konfiguracja środowiska testowego Vitest,
// dołączana automatycznie przez "setupFiles" w vite.config.ts
```

> As of `@testing-library/jest-dom` v7, the plain `@testing-library/jest-dom`
> entry point only augments Jest's `expect`; the `/vitest` subpath is what
> augments Vitest's `Assertion` interface (and must also be listed in
> `tsconfig.app.json`'s `"types"` array instead of the bare package name),
> since this boilerplate uses Vitest, not Jest.

---

### `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React Vite TypeScript App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

### `.gitignore`

```
node_modules
dist
dist-ssr
coverage
*.local
.DS_Store
```

---

### `.lintstagedrc.json`

```json
{
  "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
  "*.{json,css,md}": ["prettier --write"]
}
```

---

### `.husky/pre-commit`

```
npx lint-staged
```

> Husky v9 hook scripts no longer need the old shebang/sourcing
> boilerplate (`#!/usr/bin/env sh` + sourcing `husky.sh`) — a plain
> command is sufficient, and `npx husky init` scaffolds the file in
> exactly this minimal form.

---

## 6. Setup Commands (from an empty folder)

```bash
# 1. Scaffold Vite + React + TypeScript project into the current folder
npm create vite@latest . -- --template react-ts

# 2. Install the dependencies generated by the scaffold
npm install

# 3. Install ESLint core + React and Hooks plugins + TS parser and plugin + Prettier conflict resolver
npm install -D eslint eslint-plugin-react eslint-plugin-react-hooks eslint-config-prettier @typescript-eslint/parser @typescript-eslint/eslint-plugin

# 4. Install Prettier + Tailwind CSS class-sorting plugin
npm install -D prettier prettier-plugin-tailwindcss@0.8.1

# 5. Install Tailwind CSS v4 + its official Vite plugin, plus daisyUI
npm install -D tailwindcss @tailwindcss/vite daisyui@latest

# 6. Install Vitest + Testing Library stack for TDD
#    (@testing-library/dom is a required peer of @testing-library/react)
npm install -D vitest @testing-library/react @testing-library/dom @testing-library/jest-dom jsdom

# 7. Install TypeScript 6 (replacing the scaffold's default TS version) —
#    see Section 3 / PLAN.md for why this boilerplate stays on v6
npm install -D typescript@^6.0.0

# 8. Install app-level runtime libraries: HTTP client, date library,
#    Redux Toolkit + React-Redux (state), TanStack Query + its devtools
#    (server-state), react-icons, React Router (Data mode), and
#    react-toastify (notifications)
npm install axios@latest dayjs@latest @reduxjs/toolkit@latest react-redux@latest @tanstack/react-query@latest @tanstack/react-query-devtools@latest react-icons@latest react-router@latest react-toastify@latest

# 9. Install Husky + lint-staged
npm install -D husky lint-staged

# 10. Initialize git (required by Husky)
git init

# 11. Initialize Husky (creates .husky/ and wires the "prepare" script)
npx husky init

# 12. Set the pre-commit hook to run lint-staged
echo "npx lint-staged" > .husky/pre-commit

# 13. Replace generated config/source files with the versions from
#     Section 5 above (tsconfig.json, tsconfig.app.json, tsconfig.node.json,
#     vite.config.ts, .eslintrc.cjs, .prettierrc, .prettierignore,
#     tailwind.config.js, src/index.css, src/App.tsx,
#     src/App.test.tsx, src/main.tsx, src/vite-env.d.ts,
#     src/test/setup.ts, .lintstagedrc.json), removing any default Vite
#     boilerplate (logo assets, counter demo, default App.css)

# 14. Run the test suite once to confirm the TDD setup works
npm run test:run

# 15. Run the type checker
npm run typecheck

# 16. First commit
git add .
git commit -m "chore: initial project setup with Vite, React, TypeScript, ESLint, Prettier, Tailwind, Vitest and Husky"

# 17. Start the dev server
npm run dev
```

After step 17, the app should be running (default `http://localhost:5173`)
and render a single centered "Hello world!" heading styled with Tailwind
utility classes. Step 14 should show **1 passing test**.

> Step 8 installs every package from Section 2's Tech Stack as
> `dependencies` (runtime libraries the shipped app needs), unlike the
> other install steps above, which are all `-D` / `devDependencies`
> (tooling only used while building, linting, and testing). Wiring these
> libraries into the app itself — a Redux store, a `QueryClientProvider`,
> a `<BrowserRouter>`, a shared `axios` instance, a `<ToastContainer />`
> — is implementation work for a later feature, not part of this initial
> scaffold.

---

## 7. Conventions Enforced by This Setup

- **No semicolons** at the end of lines (`"semi": false` in Prettier;
  ESLint defers to Prettier via `eslint-config-prettier`).
- **Arrow functions** for all React components (`const App = () => {}`),
  not `function App() {}`. This applies to usual functions also.
- **Single quotes** for strings (`"singleQuote": true`).
- **Tailwind classes auto-sorted** on every format/pre-commit run via
  `prettier-plugin-tailwindcss`, so `className` strings always follow
  Tailwind's recommended class order — no manual sorting needed.
- **Code comments in Polish**, everything else (identifiers, docs,
  commit messages) in English.
- **Commit messages in English**, using a conventional, imperative style
  (e.g. `chore: ...`, `feat: ...`, `fix: ...`, `test: ...`).
- **TDD workflow**: for every new piece of behaviour, write a failing
  test in a `*.test.tsx` file next to the component first (red), then
  implement the minimum code to pass it (green), then refactor.
- Every commit is automatically linted and formatted via the
  `pre-commit` hook — commits are blocked if `eslint --fix` or
  `prettier --write` fail on staged files.

---

## 8. Explicit Non-Goals

Do **not** add, in this boilerplate:

- Airbnb, Standard, or any other opinionated ESLint preset
- Zustand, MobX, Jotai, Recoil, or any state-management library beyond
  Redux Toolkit / React Redux (already in scope, see Section 2)
- Any router beyond React Router (already in scope, see Section 2) — no
  TanStack Router, no framework-mode React Router (`@react-router/dev`,
  file-based routing, a `routes.ts` config, or a `root.tsx` entry point);
  this boilerplate uses React Router in **Data mode**
  (`createBrowserRouter` + `<RouterProvider>`), which needs no extra
  package or build-config change beyond the `react-router` dependency
  itself — see Section 2
- End-to-end testing tools (Playwright, Cypress) — only unit testing
  (Vitest + Testing Library) is in scope
- Any default Vite template leftovers: `src/assets/react.svg`,
  `src/App.css`, the counter demo, or the spinning-logo styles
- TypeScript 7 as a dependency — this boilerplate stays on
  `typescript@^6.0.0` deliberately (see Section 3 / `PLAN.md`); do not
  upgrade to v7 until `@typescript-eslint` ships official support for it

---

## 9. Definition of Done

A feature built on top of this boilerplate is **not done** until every
item below holds. This applies to all future feature work, not just
the initial scaffold.

- **Test-first.** A failing test existed before the implementation
  (red), and the minimal code was then written to pass it (green), per
  the TDD workflow in Section 7.
- **`npm run test:run` passes** — the full suite, not just the new
  test file.
- **`npm run typecheck` passes** with no errors.
- **`npm run lint` passes** with zero warnings (`--max-warnings 0`).
- **`npx prettier --check .` reports no formatting issues** (or the
  files have been run through `prettier --write`).
- **`npm run build` succeeds.**
- **Visually verified**, for any UI-facing change: run the dev server
  and check the actual rendered result (e.g. a headless-browser
  screenshot) against the mockup or expected behaviour — passing tests
  alone do not confirm the feature looks or behaves right.
- **`PLAN.md` updated** with a short entry for the feature (what it is
  and which files implement it), so the implemented-features log stays
  in sync with the code.
- **Committed** with a conventional, imperative commit message in
  English (e.g. `feat: ...`, `fix: ...`), per Section 7.
