# Plan

## Delivery steps

Scope of each step: `SPEC.md` section 14. Status: `todo`, `in progress`,
`awaiting verification`, `done`.

| #   | Step                                                         | Status                               |
| --- | ------------------------------------------------------------ | ------------------------------------ |
| 0   | Boilerplate                                                  | awaiting verification (visual check) |
| 1   | Foundations: types, utils, API client, store, persistence    | todo                                 |
| 2   | Router skeleton, layouts, header, theme, toasts, error pages | todo                                 |
| 3   | UI building blocks                                           | todo                                 |
| 4   | Home and About                                               | todo                                 |
| 5   | Products: filters, grid/list, pagination                     | todo                                 |
| 6   | Product detail and cart                                      | todo                                 |
| 7   | Register, login, guest, logout, guards                       | todo                                 |
| 8   | Checkout and orders                                          | todo                                 |
| 9   | Fidelity, responsiveness and accessibility pass              | todo                                 |

## Decisions

- Commits only after the user approves; push only on request.
- `AGENTS.md` holds the working rules; `CLAUDE.md` imports it and keeps mockup porting notes.
- `AGENTS.md` is in English, as `STACK.md` requires for documentation.
- `PLAN.md` holds step status, change log and decisions.
- Products and orders live only in React Query; Redux holds user and cart (`SPEC.md` Q1).
- Switching theme or products layout shows no toast (Q4).
- Login and register have a dark page background in dark mode, unlike the mockups (Q5).

# Change log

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
