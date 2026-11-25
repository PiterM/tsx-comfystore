# Plan / implemented features

## Boilerplate

Vite + React + TypeScript + Tailwind v4 + daisyUI + Vitest + ESLint + Prettier + Husky,
as specified in `STACK.md`. Entry: `src/main.tsx`, `src/App.tsx`, first test `src/App.test.tsx`.

Additions on top of `STACK.md`:

- `src/index.css`: mockup design tokens; they override the daisyUI `winter`/`dracula`
  values for `primary`, `secondary`, `neutral`, `accent`. `dark:` is bound to `dracula`.
- `index.html`: title, favicon and Google Fonts from the mockups.
- `.prettierignore`: `.docs`, `STACK.md`, `DESIGN.md` are not reformatted.

Libraries (router, store, query client, axios instance, toasts) are installed but not wired.

## TypeScript 6

TypeScript 7 does not expose the compiler API that `@typescript-eslint/parser` needs,
so the project pins `typescript@^6` (see `STACK.md`, section 3).
