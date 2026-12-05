# Plan

## First version: stages and tasks

Version 1 means: all acceptance criteria in `SPEC.md` section 15 are met. Stages 1-9 match
`SPEC.md` section 14; stage 0 prepares the ground.

| Milestone | Stages | The user can                         |
| --------- | ------ | ------------------------------------ |
| M1        | 0-3    | open the app shell, switch the theme |
| M2        | 4-5    | browse and filter products           |
| M3        | 6      | build a cart                         |
| M4        | 7-9    | sign in, order, see order history    |

Status: `todo`, `in progress`, `awaiting verification`, `done`, `dropped`.

**Base definition of done**, for every task in addition to its own criteria: the test was written
first, all checks in `AGENTS.md` section 6 pass, this plan is updated, and the user has approved
the commit.

### Overview

| Task | Name                                            | Depends on         | Status |
| ---- | ----------------------------------------------- | ------------------ | ------ |
| -    | Boilerplate                                     | -                  | done   |
| 0.1  | Set up visual verification                      | -                  | done   |
| 0.2  | Correct the data loading rule in the spec       | -                  | done   |
| 1.1  | Config, types and pure utilities                | -                  | done   |
| 1.2  | API client and endpoints                        | 1.1                | done   |
| 1.3  | Redux store and slices                          | 1.1                | done   |
| 1.4  | Persistence in localStorage                     | 1.3                | done   |
| 1.5  | Query layer and test utilities                  | 0.2, 1.2, 1.3      | done   |
| 2.1  | Router, layouts and providers                   | 1.4, 1.5           | done   |
| 2.2  | Header, navigation and theme                    | 2.1, 0.1           | done   |
| 2.3  | Toasts, error pages and loading states          | 2.1, 3.1           | done   |
| 3.1  | Basic components                                | 2.1, 0.1           | done   |
| 3.2  | Form controls                                   | 3.1                | done   |
| 4.1  | Product cards and grid                          | 3.1                | done   |
| 4.2  | Home page with carousel                         | 4.1, 2.3           | done   |
| 4.3  | About page                                      | 3.1                | done   |
| 5.1  | Filters and product loader                      | 3.2, 4.1           | done   |
| 5.2  | Grid and list layouts, pagination, empty result | 5.1                | done   |
| 6.1  | Product detail and add to cart                  | 3.2, 2.3           | done   |
| 6.2  | Cart page                                       | 6.1                | done   |
| 6.3  | Product color in the address                    | 6.2                | done   |
| 7.1  | Registration and login                          | 2.3, 3.2, 1.4      | done   |
| 7.2  | Guest user and logout                           | 7.1                | done   |
| 7.3  | Route guards and session expiry                 | 7.1, 6.2, 2.2      | done   |
| 8.1  | Checkout                                        | 7.3, 6.2           | done   |
| 8.2  | Order history                                   | 8.1                | done   |
| 8.3  | Code review follow-up                           | 8.2                | done   |
| 9.1  | Visual and responsive pass                      | 4.2, 4.3, 5.2, 8.2 | done   |
| 9.2  | Accessibility pass                              | 9.1                | done   |
| 9.3  | Acceptance of version 1                         | 9.2                | done   |

### Stage 0: Preparation

#### 0.1 Set up visual verification

- **Description:** Find a way to compare the running app with the mockups. At the start the
  container could not run a headless browser (missing system libraries).
- **Result:** An agreed, repeatable comparison procedure.
- **Done when:** The procedure is written in `SPEC.md` 3.5 and the boilerplate (stage 0) is verified
  with it.
- **Verification:** One mockup and the app are viewed in light and dark at 390, 768 and 1280 px.
- **Depends on:** -
- **Risks:** Needs the user. Blocks closing every UI task. The mockups need internet (Tailwind CDN,
  fonts, placeholder images).

#### 0.2 Correct the data loading rule in the spec

- **Description:** Replace `ensureQueryData` in `SPEC.md` 4.1 with `queryClient.query(options)`.
  `ensureQueryData` is deprecated and returns cached data even after invalidation (confirmed with a
  temporary test).
- **Result:** Spec and code will use one loading method that respects `staleTime` and invalidation.
- **Done when:** The user has approved the change and `SPEC.md` is updated.
- **Verification:** `prettier --check`; review of the diff.
- **Depends on:** -
- **Risks:** Needs approval. Must be settled before 1.5.

### Stage 1: Foundations

#### 1.1 Config, types and pure utilities

- **Description:** `config.ts`, API and domain types, price and date formatting, cart totals,
  pagination model, parsing of product filter URL parameters.
- **Result:** `src/config.ts`, `src/api/types.ts`, `src/utils/*`.
- **Done when:** Rules of `SPEC.md` 7.2, 9.4 and 9.10 are covered, including invalid input. Money is
  integer cents.
- **Verification:** Unit tests, for example subtotal 74979 gives tax 7498 and total 82477.
- **Depends on:** -
- **Risks:** Rounding errors; the `MMM Do` format needs the dayjs `advancedFormat` plugin. The guest
  account is added later (7.2).

#### 1.2 API client and endpoints

- **Description:** Shared axios instance (base URL, 60 s timeout), `ApiError` normalisation, token
  added only for `/orders`, functions for products, auth and orders.
- **Result:** `src/api/client.ts`, `products.ts`, `auth.ts`, `orders.ts`.
- **Done when:** The token is obtained through an injected getter, so the client does not import the
  store. Components have no direct axios use.
- **Verification:** Tests with a fake axios adapter: URL, parameters, header, 4xx, 5xx, network
  error.
- **Depends on:** 1.1
- **Risks:** Auth and order responses are known only from the Postman examples, not checked live.

#### 1.3 Redux store and slices

- **Description:** `userSlice` (user, token, theme, layout) and `cartSlice` (items), typed hooks and
  selectors.
- **Result:** `src/store/store.ts`, `hooks.ts`, `userSlice.ts`, `cartSlice.ts`.
- **Done when:** All actions of `SPEC.md` 7.1-7.2, same product and color merged, amount capped at
  12, totals derived.
- **Verification:** Reducer and selector tests.
- **Depends on:** 1.1
- **Risks:** The `cartID` must include the color, otherwise lines merge wrongly.

#### 1.4 Persistence in localStorage

- **Description:** Save and restore session, per-owner preferences and carts; merge the anonymous
  cart on login.
- **Result:** `src/store/persistence.ts` and a store listener.
- **Done when:** Behaviour of `SPEC.md` 7.3; broken or foreign data falls back to defaults; no
  password is stored.
- **Verification:** Tests for two users, logout and login again, cart merge, corrupted JSON.
- **Depends on:** 1.3
- **Risks:** The most error-prone logic: one user must never receive another user's cart.

#### 1.5 Query layer and test utilities

- **Description:** Query client with retry rules, query options for products and orders,
  `renderWithProviders`, API fixtures.
- **Result:** `src/queries/*`, `src/test/renderWithProviders.tsx`, `src/test/fixtures/`.
- **Done when:** Keys and `staleTime` as in `SPEC.md` 6.4; 4xx not retried. Each test gets a fresh
  store and query client.
- **Verification:** Tests: a second read makes no request; a read after invalidation does.
- **Depends on:** 0.2, 1.2, 1.3
- **Risks:** Fixtures may drift from the live API.

### Stage 2: App shell

#### 2.1 Router, layouts and providers

- **Description:** All routes with placeholder pages, router context (store, query client),
  `RootLayout`, `MainLayout`, `AuthLayout`, providers in `App.tsx`.
- **Result:** `src/router/*`, `src/layouts/*`, `src/pages/*`, new app test.
- **Done when:** Every route of `SPEC.md` 5.1 renders; scroll restoration works; the placeholder
  test is replaced.
- **Verification:** Memory router tests; manual navigation.
- **Depends on:** 1.4, 1.5
- **Risks:** Router and context shape affect every later task.

#### 2.2 Header, navigation and theme

- **Description:** Top bar, desktop and mobile menu, cart badge, theme toggle, theme applied before
  first paint.
- **Result:** `src/components/layout/*`, `src/components/icons/*`, script in `index.html`, styles in
  `index.css`.
- **Done when:** Matches the mockup header; Checkout and Orders hidden when logged out; theme
  survives reload without a flash.
- **Verification:** Component tests and visual comparison.
- **Depends on:** 2.1, 0.1
- **Risks:** daisyUI base styles and `color-scheme` can change the look (`SPEC.md` 3.3). The
  logged-out top bar has no mockup. The theme script duplicates the storage format of 1.4.

#### 2.3 Toasts, error pages and loading states

- **Description:** `ToastContainer`, error boundaries, 404, server and network error views,
  skeletons.
- **Result:** `src/components/errors/*`, `Skeleton`, boundaries in the router.
- **Done when:** Every case in `SPEC.md` 10 has its view; the header stays visible; no technical
  details on screen.
- **Verification:** Tests with failing loaders and an unknown URL; visual check in both themes.
- **Depends on:** 2.1, 3.1
- **Risks:** No mockups; the user should accept the design.

### Stage 3: UI building blocks

#### 3.1 Basic components

- **Description:** `Button`, `ButtonLink`, `Card`, `PageContainer`, `SectionTitle`, `EmptyState`.
- **Result:** `src/components/ui/*`.
- **Done when:** Class strings equal the mockups; all variants of `SPEC.md` 8.
- **Verification:** Component tests and visual comparison.
- **Depends on:** 2.1, 0.1
- **Risks:** Tailwind v3/v4 differences are best fixed here, once.

#### 3.2 Form controls

- **Description:** `FormInput`, `FormSelect`, `FormRange`, `FormCheckbox`.
- **Result:** `src/components/ui/Form*.tsx`.
- **Done when:** Labels bound to inputs, error text, focus ring as in the mockups.
- **Verification:** Component tests; keyboard check; visual comparison.
- **Depends on:** 3.1
- **Risks:** Native select, range and checkbox differ between browsers.

### Stage 4: Home and About

#### 4.1 Product cards and grid

- **Description:** `ProductCard`, `ProductGrid` with the entry animation.
- **Result:** `src/components/products/*`.
- **Done when:** API image, title and price; links to the detail page; reduced motion respected.
- **Verification:** Component tests and visual comparison.
- **Depends on:** 3.1
- **Risks:** Long titles and differently shaped images.

#### 4.2 Home page with carousel

- **Description:** Loader for featured products, hero section, `HeroCarousel`, featured grid.
- **Result:** `src/pages/Home.tsx`, `HeroCarousel`, loader.
- **Done when:** `SPEC.md` 9.2, including auto-advance, pause and wrap-around.
- **Verification:** Tests with fake timers and loader tests; visual comparison.
- **Depends on:** 4.1, 2.3
- **Risks:** Timers leaking after unmount; slow first API response.

#### 4.3 About page

- **Description:** Static page.
- **Result:** `src/pages/About.tsx`.
- **Done when:** Matches `about.html`.
- **Verification:** Render test and visual comparison.
- **Depends on:** 3.1
- **Risks:** Q6 (lorem ipsum) must be confirmed first.

### Stage 5: Products

#### 5.1 Filters and product loader

- **Description:** Filter form kept in the URL, loader with parameters, Search and Reset, count
  line.
- **Result:** `ProductFilters`, products loader and page.
- **Done when:** `SPEC.md` 9.4; options from `meta`; sort value `high`; price sent in cents.
- **Verification:** Parameter and loader tests; form restored after reload and back/forward.
- **Depends on:** 3.2, 4.1
- **Risks:** Uncontrolled fields may keep old values after navigation.

#### 5.2 Grid and list layouts, pagination, empty result

- **Description:** `ProductListItem`, `ProductList`, `LayoutToggle`, `Pagination`, "No products
  found".
- **Result:** Components in `src/components/products/` and `ui/Pagination`.
- **Done when:** Layout is stored per user; pagination keeps filters; rules of `SPEC.md` 9.10.
- **Verification:** Component and integration tests; compare all `products-*.html`.
- **Depends on:** 5.1
- **Risks:** A new search must return to page 1.

### Stage 6: Product detail and cart

#### 6.1 Product detail and add to cart

- **Description:** Loader, breadcrumb, `ColorPicker`, amount, add-to-cart action, toast.
- **Result:** `src/pages/ProductDetail.tsx`, action, `ColorPicker`.
- **Done when:** `SPEC.md` 9.5; unknown id shows 404; badge updates.
- **Verification:** Loader and action tests; visual comparison.
- **Depends on:** 3.2, 2.3
- **Risks:** Q3 must be confirmed first. Color swatches need keyboard support.

#### 6.2 Cart page

- **Description:** `CartItemRow`, `OrderSummary`, amount and remove actions, empty state.
- **Result:** `src/pages/Cart.tsx`, `src/components/cart/*`.
- **Done when:** `SPEC.md` 9.6; totals correct; changes survive reload.
- **Verification:** Integration test: add, change, remove; compare both cart mockups.
- **Depends on:** 6.1
- **Risks:** The `py-2` / `py-1.5` class conflict on the select. The checkout guard arrives in 7.3.

#### 6.3 Product color in the address

- **Description:** Route `products/:productId/:colorId?`, where `colorId` is the position of the
  color (from 1). Clicking a color changes the address; cart lines link to it. Requested by the
  user before 9.3; replaces `?color=`.
- **Result:** Router, product page, `ColorPicker`, `colorId` on cart lines.
- **Done when:** Without `colorId` the first color is selected; a color click keeps scroll, amount
  and history; the cart link opens the color of the line.
- **Verification:** Tests; browser check with a mocked API; comparison of the product and cart
  mockups.
- **Depends on:** 6.2
- **Risks:** Cart lines stored earlier have no `colorId`.

### Stage 7: Accounts and access

#### 7.1 Registration and login

- **Description:** Both pages, actions, validation, field errors and API error toasts.
- **Result:** `src/pages/Login.tsx`, `Register.tsx`, actions.
- **Done when:** `SPEC.md` 9.9 and Q5; buttons disabled while submitting; Enter submits.
- **Verification:** Action tests with a mocked API; visual comparison; one live run after consent.
- **Depends on:** 2.3, 3.2, 1.4
- **Risks:** A live run creates an account in the public API (ask first). Real error messages are
  unverified.

#### 7.2 Guest user and logout

- **Description:** Guest login, logout action, header state, clearing order cache.
- **Result:** Guest account in `src/config.ts`, logout route.
- **Done when:** Guest can log in; logout restores anonymous cart and preferences and removes cached
  orders.
- **Verification:** Action tests; one live guest login after consent.
- **Depends on:** 7.1
- **Risks:** Q2 must be confirmed first. The demo account may not exist; it is shared with
  strangers.

#### 7.3 Route guards and session expiry

- **Description:** `requireAuth`, `guestOnly`, safe `redirectTo`, handling of 401 and 403.
- **Result:** `src/router/middleware/*`.
- **Done when:** `SPEC.md` 5.2 and 6.1; external redirect targets are rejected.
- **Verification:** Router tests: guarded URL, redirect back, expired token.
- **Depends on:** 7.1, 6.2, 2.2
- **Risks:** Open redirect; redirect loops.

### Stage 8: Checkout and orders

#### 8.1 Checkout

- **Description:** Form, order summary, place-order action, empty state.
- **Result:** `src/pages/Checkout.tsx`, action.
- **Done when:** `SPEC.md` 9.7: payload, cart cleared only on success, orders cache invalidated, no
  double submit.
- **Verification:** Action tests for success and failure; compare both checkout mockups; one live
  order after consent.
- **Depends on:** 7.3, 6.2
- **Risks:** A live order writes data to the public API (ask first). The payload is known only from
  the Postman example.

#### 8.2 Order history

- **Description:** Loader, `OrdersTable`, `OrderCards`, pagination, empty list.
- **Result:** `src/pages/Orders.tsx`, `src/components/orders/*`.
- **Done when:** `SPEC.md` 9.8; a new order appears first; page kept in the URL.
- **Verification:** Loader and component tests; compare `orders*.html`; one live check after
  consent.
- **Depends on:** 8.1
- **Risks:** The default sort order of the API is unknown. The guest account has many pages.

#### 8.3 Code review follow-up

- **Description:** Points of the code review that the user chose: first 10 (unused type, stale and
  overlong comments), 11 (one helper that renders the app in tests) and 13 (outdated documents).
  Then 2-9: split storage from persistence, share duplicated logic and markup, simplify the
  checkout action, move the filter focus handling to a hook.
- **Result:** `src/test/renderApp.tsx`, the refactored sources, updated tests, `SPEC.md` and this
  plan.
- **Done when:** No behaviour changes; the same tests with the same assertions pass.
- **Verification:** Base checks; compare the assertions before and after.
- **Depends on:** 8.2
- **Risks:** A shared helper could hide a difference that a test relied on.

### Stage 9: Quality and release

#### 9.1 Visual and responsive pass

- **Description:** Compare every mockup state again and fix differences.
- **Result:** Corrected styles and a list of accepted differences.
- **Done when:** All states of `SPEC.md` 3.2 checked in both themes at three widths.
- **Verification:** Procedure from 0.1.
- **Depends on:** 4.2, 4.3, 5.2, 8.2
- **Risks:** Late differences in shared components can touch many pages; check each page when it is
  built.

#### 9.2 Accessibility pass

- **Description:** Keyboard navigation, labels, focus, alt texts, document titles.
- **Result:** Corrections in components.
- **Done when:** All items of `SPEC.md` 12.
- **Verification:** Keyboard-only walkthrough and tests for roles and labels.
- **Depends on:** 9.1
- **Risks:** Some mockup colors have low contrast; changing them needs approval.

#### 9.3 Acceptance of version 1

- **Description:** Walk through every acceptance criterion in the production build.
- **Result:** A checklist with the result of each criterion; version `1.0.0`.
- **Done when:** All criteria of `SPEC.md` 15 pass or the user accepts the exception.
- **Verification:** `npm run build`, `npm run preview`, full manual run (register to order history).
- **Depends on:** 9.2
- **Risks:** Depends on the public API being available; live writes need consent.

### Risks for the whole project

| Risk                                             | Response                                                 |
| ------------------------------------------------ | -------------------------------------------------------- |
| The public API is slow, down or its data changes | long timeout, error views, tests on fixtures only        |
| Node is an alpha version (27)                    | use an LTS release, for example 24, if odd errors appear |

Checked with temporary tests: `localStorage`, router actions and router middleware work in the
test environment.

### Decisions needed from the user

All open questions of `SPEC.md` section 16 are decided. Every live write request still needs
consent before it is sent.

## Redesign: Open Storage

A new look, planned for the whole application and built for the header and the home page. The brief
was confirmed by the user on 2026-11-27; `PRODUCT.md` holds the audience and the brand. Tasks 10.1
and 10.2 are done. The user dropped 10.3-10.7 on 2026-11-27: the layout is fine as it is.

**Direction** (design seed `seed:e2233f4054446429`): a furniture store as an open museum storage.

- Colors are the palette of `DESIGN.md` (user): beige wall, gold inventory tags, a charcoal top
  bar and a quiet sand ground for the racking on the home page. The dark theme is the storage after
  hours.
- The racking ground takes a large part of the home page.
- One plain grotesque from Google Fonts with tabular figures replaces Playfair Display and Inter.
- The signature element is the tag: title, company, price, colors. Hover and keyboard focus turn
  it gold, and the same mark is used across the application.
- The structure frames photos and never covers them. The strong accent is only for the active item
  and the primary action. Every page has one obvious next step.
- Avoid: a generic store template; animation or decoration that delays finding a product.

**Unchanged:** every function and route, filters in the address, toasts, focus handling,
accessibility (`SPEC.md` 12), both themes, no horizontal scrolling from 320 px, no new
dependencies.

**Rules the tasks followed:** the base definition of done above; `SPEC.md` changed in the same
commit as the behaviour or look it describes; the running app was checked as in `SPEC.md` 3.5.
Product list, product page, cart, checkout, login, registration, orders and About keep the layout
of version 1 and take only the new colors, font and header.

### Overview

| Task | Name                                     | Depends on | Status  |
| ---- | ---------------------------------------- | ---------- | ------- |
| 10.1 | Colors, fonts and header                 | -          | done    |
| 10.2 | Home page: department racks              | 10.1       | done    |
| 10.3 | Product list and product page            | 10.1       | dropped |
| 10.4 | Cart and checkout                        | 10.3       | dropped |
| 10.5 | Login, registration and orders           | 10.1       | dropped |
| 10.6 | Errors, empty states and About           | 10.1       | dropped |
| 10.7 | Design document and acceptance of design | 10.2-10.6  | dropped |

#### 10.1 Colors, fonts and header

- **Description:** New design tokens for both themes, the new font, the tag state mark, and the
  header: top bar, logo, navigation, mobile menu, theme button, cart badge.
- **Result:** `src/index.css`, `index.html`, layout components, `SPEC.md` section 3.
- **Done when:** The header matches the direction in both themes, and text on every page, including
  those not yet redesigned, keeps a contrast of at least 4.5:1.
- **Verification:** Base checks; `src/themeContrast.test.ts` with the new colors; running app.
- **Depends on:** -
- **Risks:** Tokens are shared, so every page changes at once. The font is proposed to the user
  before it is applied. `SPEC.md` 3.1 keeps the entry animation: ask whether it stays.

#### 10.2 Home page: department racks

- **Description:** A heading on the rack beam ("Find a piece for your room", "Browse by department
  or start with the featured pieces."), one bay per department with a photo, name and product count,
  leading to `/products?category=…`, and a **Featured** shelf with tags, four columns on desktop.
  The carousel is removed. No **Add to bag** on this page.
- **Result:** New home page; `SPEC.md` 3.6, 9.2, 13 and Q6 updated.
- **Done when:** All departments are visible without scrolling on desktop (five low rows on a
  phone); names show at once, photos and counts follow without moving the layout; a bay whose data
  fails still leads to its list; an empty department shows 0; without featured products the shelf is
  hidden.
- **Verification:** Base checks; tests for the bays, their links, loading and failure; running app.
- **Depends on:** 10.1
- **Risks:** Five more requests to a slow server (accepted). They use the same query as the product
  list, so the list can open from the cache. The number of bays follows the API. The carousel tests
  go with the carousel. Stock photos differ in framing.

#### Dropped tasks 10.3-10.7

Their full descriptions are in the history of this file. They would have brought:

- the new look to the product list and page (10.3), cart and checkout (10.4), login, registration
  and orders (10.5), errors, empty states and skeletons (10.6);
- a demo store text on About instead of the lorem ipsum (10.6);
- a new run of the acceptance criteria (10.7); its `DESIGN.md` part was done later.

## Decisions

- Redesign font: Archivo for headings and text (user). The entry animation is a short fade of the
  whole list, without the stagger (user).
- The redesign keeps the token names of version 1 and changes their values. Renaming them was
  rejected: it would touch every page before its turn.
- The palette is the one of `DESIGN.md` (user). It replaces the cobalt and yellow palette that came
  with the redesign brief; the layout stays.
- The redesign ends after the header and the home page: tasks 10.3-10.7 are dropped (user).
- The redesign direction is "Open Storage" (user). It was chosen over a department directory and a
  conventional store layout.
- The demo store is shown as fictional through its texts alone, without a separate notice (user).
- The home page is an entry to the catalogue: departments first, the carousel removed (user allows
  it), and color and amount are still chosen only on the product page.
- Commits only after the user approves; push only on request.
- `AGENTS.md` holds the working rules; `CLAUDE.md` imports it and keeps styling notes.
- `AGENTS.md` is in English, as `STACK.md` requires for documentation.
- `PLAN.md` holds step status, change log and decisions.
- Products and orders live only in React Query; Redux holds user and cart (`SPEC.md` Q1).
- Switching theme or products layout shows no toast (Q4).
- Login and register have a dark page background in dark mode, unlike the mockups (Q5).
- Visual checks are made in the running app (`SPEC.md` 3.5). The mockup comparison scripts were
  removed (user). A headless browser is not used for end-to-end tests, which `STACK.md` excludes.
- Loaders read through `queryClient.query()`, not the deprecated `ensureQueryData`, which
  returns invalidated data.
- Invalid money input never becomes a made-up value: `formatPrice` and `formatDate` return an
  empty string, and cart totals skip a line with a bad price or amount.
- The tax rate is an integer percentage, so totals are computed without fractional factors.
- `VITE_API_URL` is type-checked in `config.ts` instead of declaring `ImportMetaEnv`.
- One shared axios instance gets the token through `setTokenGetter`. A client factory passed to
  every function was rejected: the spec asks for one client and tests only swap its adapter.
- `ApiError` keeps the status (`null` without a response), message and details, but not the
  original error, whose request holds the password or the token.
- `createOrder` returns nothing: the app only needs to know that it succeeded. The response is a
  flat object, unlike the other endpoints.
- The store is created by `setupStore()`, not exported as an instance, so the app and every test
  get their own.
- `itemAdded` builds `cartID` itself, so the color cannot be left out.
- Amounts above 12 are capped; zero, negative and fractional amounts are ignored. Removing a line
  is only done by `itemRemoved`.
- `loginSucceeded` keeps only `id`, `username` and `email`, not the other fields the API returns.
- `setupStore()` stays free of side effects; `setupPersistentStore()` adds loading and the
  listener. Slice tests therefore never touch `localStorage`.
- Only user changes are written. `cartLoaded` and `preferencesLoaded` write nothing, so a system
  theme is not stored just by opening the app.
- Only the anonymous cart is ever merged on login, even if another user was still logged in.
- Preferences inherited on first login are stored for that user at once.
- Stored cart lines go through the cart reducer, so the same rules apply to them as to new ones.
- The query client is created by `createQueryClient()`. Its retry rules are client defaults, so
  they also apply to `queryClient.query()` in loaders.
- Queries use `networkMode: 'always'`. By default an offline query waits for the network, so a
  loader would hang instead of showing "Cannot reach the server" (`SPEC.md` 10).
- `App` receives the store, the query client and the router as props; `setupApp()` creates and
  connects them. Tests render the real `App` with a memory router.
- The router context holds one object with both dependencies (`appContext`).
- Opening `/logout` redirects home and changes nothing; logging out is only the POST action.
- `AuthLayout` sets the text color itself, because the daisyUI theme would otherwise tint it.
- Prettier reads `src/index.css` (`tailwindStylesheet`), so it sorts classes with the project's
  own colors correctly.
- The theme script in `index.html` repeats the storage rules of `storage.ts`, because it must
  run before the app. A test compares both on the same stored data. A shared module was rejected:
  it would load too late or need a build plugin.
- `RootLayout` sets `data-theme` on `<html>`, so it also covers the pages without a header.
- daisyUI root styles are overridden in `index.css`: light `color-scheme`, mockup page color on
  `<html>`, default scrollbar.
- The mobile menu closes on tapping one of its links, before the next page loads (agreed,
  `SPEC.md` 9.1), and on every other navigation, including back and forward.
- A pathless route under `MainLayout` holds the error boundary and the first-load skeleton, so
  both appear inside `<main>` and the header stays.
- Error views show fixed texts, never the error message. API errors other than 404, 5xx and no
  response get the generic view.
- "Try again" reruns the loaders of the current address with `useRevalidator`.
- The skeleton class is `shimmer`, because daisyUI already styles `skeleton` and `progress`.
- UI components add only the shared mockup classes; spacing, width and text size come from the
  caller through `className`. A class merging library was not added.
- The mockups no longer matter for the project (user), so the tests that compared class lists with
  the mockup files were removed. This replaces the earlier decision to keep such tests.
- Form fields look as the v3 mockups render them, including browser defaults that v4 removes:
  white text inputs and `#efefef` selects in the light theme.
- Form fields take only an initial value (`defaultValue`), except where the caller controls a
  native input or select. `FormRange` keeps state only for its value label.
- Error text under inputs is `red-700`, and `red-300` in dark mode (`red-400` was below 4.5:1 on
  the page background). Only `FormInput` shows errors.
- Product cards do not lift on hover, although the mockup class says so: in the v3 rendering the
  entry animation overrides the lift, so only the shadow changes.
- The carousel also pauses while keyboard focus is inside (agreed, `SPEC.md` 9.2), because the
  focused slide would otherwise move away. Focus left by a mouse click does not pause it.
- Home and About keep the lorem ipsum (Q6).
- The filter fields are uncontrolled and recreated on every navigation (`key={location.key}`), so
  they always show the address. Focus returns to the field a search was sent from.
- The products page has a visually hidden `h1` "Products"; the mockup has no heading.
- Disabled **Prev** and **Next** stay links with `aria-disabled`, so keyboard focus is not lost.
- **Add to bag** stays on the product page and shows a toast (Q3). It uses `useFetcher`, so it
  adds no history entry, and the product route does not reload after the action.
- Color swatches have a dashed focus outline, so focus does not look like a second selection.
- Login and register show the server message only for 400 and for no connection; other failures
  get a generic text. The forms use `noValidate`, so errors appear under the fields.
- **Guest User** uses the project's own test account (Q2), the only password in the code
  (`GUEST_ACCOUNT` in `src/config.ts`). Anyone with the repository can log in to it.
- 401 and 403 are handled once, in `requireAuth` after `next()`. An expired session returns to the
  same page after the next login (`redirectTo`, `SPEC.md` 6.1).
- Notifications raised by route guards wait for the toast container
  (`src/utils/toastsReady.ts`): under `StrictMode` react-toastify drops earlier ones. `StrictMode`
  stays at the root, because nested inside `App` it did not double-mount effects.
- Order, registration and login submissions share the request that is already running
  (`createSingleFlight`): a disabled button alone let three quick Enters send three orders.
- Gray and gold text differ from the mockups for contrast (agreed, `SPEC.md` 3.6). Overriding
  `--color-*` was rejected: it would also change backgrounds and borders.
- Pages are loaded on demand (agreed, `SPEC.md` 5.1). `lazy` is written as a function: with the
  object form React Router 8.5.3 deletes loaded keys from the shared `routes` array, so a second
  router (in tests) got routes without components.

# Change log

Entries about the mockups and `scripts/` describe how version 1 was built. Both are no longer used.

## Boilerplate

Vite + React + TypeScript + Tailwind v4 + daisyUI + Vitest + ESLint + Prettier + Husky,
as specified in `STACK.md`. Entry: `src/main.tsx`, `src/App.tsx`, first test `src/App.test.tsx`.

Additions on top of `STACK.md`:

- `src/index.css`: mockup design tokens; they override the daisyUI `winter`/`dracula`
  values for `primary`, `secondary`, `neutral`, `accent`. `dark:` is bound to `dracula`.
- `index.html`: title, favicon and Google Fonts from the mockups.
- `.prettierignore`: `.docs`, `STACK.md`, `DESIGN.md` are not reformatted.

Libraries (router, store, query client, axios instance, toasts) are installed but not wired.

## Visual verification (tasks 0.1, 0.2)

`scripts/screenshots.mjs` and `SPEC.md` 3.5 describe the comparison procedure. The boilerplate
was verified with it in both themes. `SPEC.md` 4.1 now names the data loading method.

## Foundations: config, types, utilities (task 1.1)

`src/config.ts` (API address and timeout, tax, shipping, limits), `src/api/types.ts`, and in
`src/utils/`: `formatPrice`, `formatDate`, `cartTotals`, `pagination`, `productFilters`,
`formatProductCount`, each with tests. Order response types follow the Postman examples and are
not checked against the live API. Merging cart lines and the cap of 12 belong to task 1.3.

## Foundations: API client and endpoints (task 1.2)

`src/api/client.ts`, `products.ts`, `auth.ts`, `orders.ts` with tests on the fake adapter in
`src/test/fakeAdapter.ts`. Order types from task 1.1 were corrected against the Postman examples.
`SPEC.md` 6.3 records three more observed API behaviours.

Left for later tasks:

- 2.1: connect `setTokenGetter` to the store.
- 6.1: reject a non-numeric product id before the request, because the API answers 500.
- 8.2: verify that `/orders` pages with `page`; neither the docs nor a public request show it.

Auth and order requests were not run against the live API.

## Foundations: Redux store and slices (task 1.3)

`src/store/store.ts`, `hooks.ts`, `userSlice.ts`, `cartSlice.ts` with tests. Selectors live next
to their slice; cart totals are memoized and not stored. The app does not use the store yet.

Left for later tasks:

- 1.4: validate stored lines before `cartLoaded`; switch cart and preferences on login and logout.
  `SPEC.md` 7.1 has no action that loads stored preferences, so one has to be agreed and added.
- 6.1: to say in the toast that the amount was capped, compare the line before adding to it.

## Foundations: persistence (task 1.4)

`src/store/persistence.ts` with tests: `setupPersistentStore()`, validated reads and one listener
middleware for writes. Added the `preferencesLoaded` action (agreed, `SPEC.md` 7.1). Without a
stored preference the theme follows `prefers-color-scheme`. `isRecord` moved from the API client
to `src/utils/isRecord.ts`. Open tabs are not synchronised with each other.

Left for later tasks:

- 2.1: create the app store with `setupPersistentStore()`.
- 2.2: the theme script reads `comfystore:session` for `user.id` (else `anonymous`), then
  `comfystore:preferences[owner].theme`, else `prefers-color-scheme`.
- 7.1: decide whether the login toast says that merging the carts capped an amount at 12.

## Foundations: query layer and test utilities (task 1.5)

`src/queries/queryClient.ts`, `products.ts`, `orders.ts`, `src/test/renderWithProviders.tsx` and
fixtures in `src/test/fixtures/`, with tests. This completes stage 1. The order fixture follows
the Postman example and is not checked against the live API.

Left for later tasks:

- 2.1: create the app client with `createQueryClient()`; add a memory router to
  `renderWithProviders` when components need one.
- 7.2: on logout call `removeQueries({ queryKey: ordersKeys.all })`.
- 8.1: after an order invalidate `ordersKeys.user(userId)`.

## App shell: router, layouts and providers (task 2.1)

`src/router/router.tsx`, `context.ts`, `src/layouts/`, placeholder pages in `src/pages/`,
`src/setupApp.ts`, providers in `App.tsx`. The "Hello world!" test is replaced by route tests.
Checked in a headless browser: every route, scroll restoration and the layout colors in both
themes. In development the React Query devtools button shows in the corner of screenshots.

Left for later tasks:

- 2.3: error boundaries, `HydrateFallback`, pending indicator and toasts. An unknown address
  still shows the router's own error screen, and `*` has an empty placeholder component.
- 3.1: move the card classes of `AuthLayout` into `Card`.
- 7.2: add the logout action to the `/logout` route.
- 7.3: add `requireAuth` and `guestOnly`; the guarded routes are open until then.

## App shell: header, navigation and theme (task 2.2)

`src/components/layout/` (header, top bar, navigation, mobile menu, logo, theme toggle, cart
badge), `src/components/icons/`, theme script in `index.html`, theme on `<html>` in `RootLayout`,
daisyUI overrides and the button cursor in `src/index.css`. `renderWithProviders` now renders
inside a memory router. In a headless browser the header and the open mobile menu matched
`about.html` pixel for pixel in both themes (menu at 390 and 768 px, header also at 1280 px).
The logged-out top bar has no mockup.

Left for later tasks:

- 7.2: the **Logout** button already posts to `/logout`, which has no action until then, so
  pressing it shows the router's error screen. Logging in through the UI arrives in 7.1.

## App shell: toasts, errors and loading (task 2.3)

`src/components/errors/`, `AppToasts`, `PageSkeleton` and `PendingBar` in
`src/components/layout/`, error boundaries and fallbacks in the router, toast container in
`App.tsx`, shimmer, progress bar and toast font in `src/index.css`. Task 3.1 was not done yet,
so `EmptyState`, `Button`, `ButtonLink` (primary variant only) and `Skeleton` were added to
`src/components/ui/`.

Checked in a headless browser in both themes at 390 and 1280 px. Real pages have no loaders
yet, so errors and delays were injected into the served modules. With the texts of
`cart-empty.html` the empty state differed from the mockup only inside the icon.

Left for later tasks:

- 3.1: add `Card`, `PageContainer`, `SectionTitle` and the `outline` and `link` button variants.
- 6.1: throw a 404 for a non-numeric product id; `ProductError` then shows "Product not found".
- 7.3: until then an expired session (401, 403) shows the generic error view.

## UI building blocks: basic components (task 3.1)

`Card`, `PageContainer`, `SectionTitle` and the `outline` and `link` variants of `Button` and
`ButtonLink` in `src/components/ui/`. `AuthLayout` now uses `Card`; `EmptyState` and
`PageSkeleton` use `PageContainer`. The header keeps its own containers. In a headless browser
the buttons, the card and the section title matched the mockup elements pixel for pixel, normal
and hovered, in both themes. On the dark theme the elements of `login.html` were compared on the
background of the other pages (Q5). Keyboard focus keeps the browser default, as in the mockups.

## UI building blocks: form controls (task 3.2)

`FormInput`, `FormSelect`, `FormRange` and `FormCheckbox` in `src/components/ui/`, shared classes
in `fieldClasses.ts`, `ChevronDownIcon` in `src/components/icons/`. No page uses them yet.

- The mockup labels are not bound to their fields; the components bind them with `useId`.
- The price label of the range is a `<label>` instead of a `<span>`; the slider also reads the
  formatted value to screen readers (`aria-valuetext`).
- On the cart amount select `py-2` wins over `py-1.5` in the mockup, so `py-1.5` was dropped.
- In headless Chromium the fields matched the mockups pixel for pixel, normal, hovered and
  focused, in both themes. Tab, arrow keys and Space work. Firefox and Safari were not checked.
- `formatValue` is typed as `typeof formatPrice`: the base ESLint `no-unused-vars` rule rejects
  parameter names in function types, and no rule or dependency was changed.

Left for later tasks:

- 5.1: give the filter form a `key` from the URL, otherwise fields keep old values after
  navigation. The slider rounds its value to `step`, so the price from the URL has to match it.
- 6.2: use `compact` on the cart amount select.
- 7.1: move focus to the first invalid field after a failed submit, so its error is read.

## Home and About: product cards and grid (task 4.1)

`ProductCard` and `ProductGrid` in `src/components/products/`, `entryDelay` in
`src/components/ui/`, `animate-entry` in `src/index.css`. The mockup test helpers moved to
`src/test/mockup.ts`. No page uses the grid yet.

- Added to the mockup classes: `wrap-break-word` on the title, so a very long word wraps instead
  of being cut off. Left out: `hover:-translate-y-0.5` (see Decisions).
- Images use `loading="lazy"`; the `alt` text is the product title, as in the mockup.
- In headless Chromium the grid matched `index.html` pixel for pixel at 390, 768 and 1280 px,
  normal and hovered, in both themes, with the mockup data. The animation is off under reduced
  motion. Long titles, a tall image and a broken image kept the layout.

Left for later tasks:

- 4.2: `<ProductGrid className="mt-8" />` under the "Featured Products" title.
- 5.2, 6.2, 8.2: reuse `entryDelay` for list rows.

## Home and About: home page with carousel (task 4.2)

`src/pages/Home.tsx`, `HeroCarousel` and `useReducedMotion` in `src/components/products/`,
`ChevronLeftIcon`, `ChevronRightIcon`, the loader in `src/router/loaders/home.ts`. `App.test.tsx`
and `errors.test.tsx` now use the fake adapter, because `/` loads products.

- Slides out of view are `inert`: otherwise Tab reaches them and the browser scrolls the carousel.
- The slide link has an inset focus outline; the default one is clipped by the carousel.
- Hover is detected with pointer events of the mouse only, so a tap does not leave it paused.
- Without featured products only the hero text is shown; with one product there are no controls.
- In headless Chromium the hero and the featured section matched `index.html` pixel for pixel at
  390, 768 and 1280 px in both themes, with the mockup data. Auto-advance, both pauses, Tab order
  and a tap were checked with the live API (public reads only).

Left for later tasks:

- The main JavaScript bundle is 494 kB; Vite warns above 500 kB, so a coming task will cross it.
  Splitting it (for example lazy routes) needs a decision.
- 9.2: document titles are still missing.

## Home and About: About page (task 4.3)

`src/pages/About.tsx`, static, as `about.html`. This completes stage 4. A `{' '}` before the
badge keeps "We love comfy" separate words for screen readers. `App.test.tsx` expects the new
heading. In headless Chromium the section matched the mockup pixel for pixel at 390, 768 and
1280 px in both themes.

## Pages loaded on demand

Between tasks 4.3 and 5.1, `src/router/router.tsx` loads every page with `route.lazy`;
`src/router/router.test.ts` checks it. The main bundle went from 495.07 to 490.73 kB only: about
450 kB of it are libraries (mostly React DOM, React Router and axios), and the app code was 24 kB.
The gain is that new pages no longer grow the main bundle.

- On the first load, `/login` and `/register` are blank until their code arrives.
- A page that cannot be downloaded shows "Unexpected error" with the header.
- In `App.test.tsx` the route test now waits for the heading before looking for `<main>`.

Left for later tasks:

- 5.1 onwards: add a new page with `lazy: page(...)`; keep its loader and action static.
- The main bundle had about 9 kB left below Vite's warning; see the vendor chunk below.

## Vendor chunk

Libraries needed from the start go into a `vendor` chunk (`vite.config.ts`, agreed). The main
file went from 490.73 to 20.93 kB, `vendor` is 470.22 kB; the total is about the same. The
`$initial` tag leaves libraries used only by pages with those pages: in a temporary build
`dayjs` landed in the orders chunk and the `vendor` file name did not change.

Left for later tasks:

- `vendor` has about 30 kB left below Vite's 500 kB warning. A new library needed from the start
  counts against it.

## Products: filters and loader (task 5.1)

`src/pages/Products.tsx`, `src/components/products/ProductFilters.tsx`, the loader in
`src/router/loaders/products.ts`. `parseProductFilters` now rounds the price down to whole
dollars. Three router tests in `errors.test.tsx` use a stub products page, as their loaders
return no data.

- The loader asks a second time when the address names a company or category that `meta` does not
  list. The address itself is not rewritten.
- In headless Chromium the filter card, the count line and the grid matched
  `products.html` and `products-filtered-chairs.html` pixel for pixel at 390, 768 and 1280 px in
  both themes, with the mockup data. The count row is 12 px lower until the layout toggle exists.
- Search, Enter, reload, back, forward, Reset and invalid values were checked with the live API
  (public reads only).

Left for later tasks:

- 5.2: put the layout toggle at the right of the count row; replace the empty grid with the
  "No products found" state; only the first 10 products are reachable until pagination. A `page`
  above `pageCount` returns no products.

## Products: layouts, pagination, empty result (task 5.2)

`ProductListItem`, `ProductList`, `LayoutToggle` in `src/components/products/`,
`src/components/ui/Pagination.tsx`, `GridIcon`, `SearchIcon`, the products page and loader. This
completes stage 5.

- The layout toggle uses buttons with `aria-pressed` instead of the mockup links, because the
  layout is stored, not part of the address. The list icon is `MenuIcon`, the same lines.
- A `page` above `pageCount` loads page 1.
- Added to the mockup list row: `min-w-0` and `wrap-break-word`, for very long titles.
- In headless Chromium the whole page content matched all six `products*.html` mockups pixel for
  pixel at 390, 768 and 1280 px in both themes, with the mockup data; hovering a page number and
  the toggle matched at 1280 px. Pagination, filters, layout after reload and an invalid page were
  checked with the live API (public reads only).

Left for later tasks:

- 8.2: reuse `Pagination` with `meta.pagination`, and handle a page above the count there too.
- 9.2: after changing the page the view scrolls to the top while focus stays on the link below.

## Product detail and add to cart (task 6.1)

`src/pages/ProductDetail.tsx`, `ColorPicker`, the loader in `src/router/loaders/productDetail.ts`,
the action in `src/router/actions/addToCart.ts`, `src/utils/parseProductId.ts`. `App.test.tsx`
now replies with one product for `/products/7`.

- A non-numeric id is a 404 without any request, so "Product not found" is shown.
- The action takes only color and amount from the form and checks them; title, price and image
  come from the product data. A failed request shows an error toast and keeps the page.
- The toast is "info" only when something was cut off at 12 of one item.
- Added to the mockup: `wrap-break-word` on the title, a `nav` around the breadcrumb, swatch
  buttons instead of spans.
- In headless Chromium the page matched `product-detail.html` and `product-detail-2.html` pixel
  for pixel at 390, 768 and 1280 px in both themes, with the mockup data. Keyboard use, the cap,
  reload and unknown ids were checked with the live API (public reads only).

Left for later tasks:

- 9.2: the document title of a product page is the product title.

## Cart page (task 6.2)

`src/pages/Cart.tsx`, `CartItemRow`, `OrderSummary`, `ColorDot` in `src/components/cart/`,
`BagIcon`, the action in `src/router/actions/cart.ts`. This completes stage 6. `App.test.tsx`
expects the empty cart at `/cart`.

- One action with an `intent` field changes an amount or removes a line. Removing a line that is
  already gone (a double click) does nothing and shows no error.
- The amount select is controlled by the store and sends on every change.
- The `py-2` / `py-1.5` conflict is solved by `compact` on `FormSelect` (task 3.2).
- In headless Chromium the page matched `cart.html` and `cart-empty.html` pixel for pixel at 390,
  768 and 1280 px in both themes, with the mockup data. Adding, changing by keyboard, removing and
  reload were checked with the live API (public reads only).

Left for later tasks:

- 7.3: until then **PROCEED TO CHECKOUT** also opens for logged-out users.
- 8.1: reuse `OrderSummary`.
- 9.2: after **Remove** focus falls back to the page (the next Tab goes to the next line). Arrow
  keys on a closed amount select show one toast per step.

## Accounts: registration and login (task 7.1)

`src/pages/Login.tsx`, `Register.tsx`, `src/components/auth/AuthForm.tsx`, the actions in
`src/router/actions/` (`login`, `register`, `reportAuthError`), `src/utils/` (`authValidation`,
`forms`, `safeRedirect`) and `isCartMergeCapped` in `src/store/persistence.ts`.

- `redirectTo` is accepted only for in-app paths; the check uses the browser URL parser.
- A successful login replaces the history entry, so Back does not return to the form.
- The login toast says when merging the carts capped an amount at 12 (`SPEC.md` 7.2).
- Focus moves to the first invalid field.
- In headless Chromium both pages matched the mockups pixel for pixel at 390, 768 and 1280 px in
  both themes, without the **Guest User** button and with the agreed dark background (Q5). With a
  focused input a few edge pixels of the button corners differed (antialiasing).
- One live run, agreed with the user: one test account was registered, then a duplicate
  registration, a wrong password and a login with an anonymous cart. The account stays in the
  public database; its credentials are not in the repository.

Left for later tasks:

- 7.2: add **Guest User** as a second submit button; add the logout action. Until then **Logout**
  shows an error screen.
- 7.3: `guestOnly` (a logged-in user can still open both pages).

## Accounts: guest user and logout (task 7.2)

`GUEST_ACCOUNT` in `src/config.ts`, `src/router/actions/logout.ts`, the guest button in
`AuthForm`. The account data was moved out of `CLAUDE.md`, where it had not been committed.

- **Guest User** is a second submit button after **Login**, so Enter still logs in with the typed
  values. A rejected guest login says "Guest login is not available right now".
- Logout ends the session, removes cached `['orders']` and goes home. The listener from task 1.4
  switches to the anonymous cart and preferences.
- The `/logout` route got an empty component, which removes a router warning.
- In headless Chromium `login.html` now matches including **Guest User**. One live guest login,
  agreed with the user, then reload and logout.

Left for later tasks:

- 7.3: `guestOnly` and `requireAuth`.

## Accounts: route guards and session expiry (task 7.3)

`src/router/middleware/auth.ts` (`requireAuth`, `guestOnly`), `src/router/endSession.ts` (shared
with logout), `src/utils/toastsReady.ts`. This completes stage 7.

- `/checkout` and `/orders` need a session; `/login` and `/register` send a logged-in user home.
- In headless Chromium: direct visits, the way from the cart through login and back, and an
  expired session against the live API with a made-up token (401). The orders page has no loader
  yet, so it was added to the served module for this check only.
- Once, right after editing files, the first direct visit showed no notification. 26 later visits
  to the dev server and 20 to the production build showed it.

Left for later tasks:

- 8.1, 8.2: the checkout action and the orders loader must let 401 and 403 through (rethrow them),
  otherwise the session is not ended. Data fetched outside loaders and actions is not covered.

## Timing races in tests (found during 7.3)

Some tests failed at random under load. Delaying `setImmediate`, which React uses for effects,
made four of them fail every time. Three only needed to wait. The fourth showed a gap in
`ProductFilters` (task 5.1): a late effect of the first render could consume the remembered field,
so the focus was not restored.

## Checkout (task 8.1)

`src/pages/Checkout.tsx`, `src/router/actions/checkout.ts` and `createSingleFlight.ts`,
`src/api/isRejectedToken.ts` (shared with `requireAuth`), `src/components/ui/useFocusFirstError.ts`
(shared with `AuthForm`). Tests that only open `/checkout` expect its new heading.

- A browser check found three `POST /orders` for three quick Enters; fixed, and the registration
  got the same protection.
- While the redirect to `/orders` is pending the page shows a skeleton, not the empty cart.
- The cart is not cleared if someone logged out while the order was being sent.
- In headless Chromium the page matched `checkout.html` and `checkout-empty.html` pixel for pixel
  at 390, 768 and 1280 px in both themes; with a focused input a few pixels differed.
- One live order, agreed with the user, placed with the guest account. It stays in the database.

Left for later tasks:

- 8.2: the list has one order; checking the order of the list needs a second one (ask first).

## Order history (task 8.2)

`src/pages/Orders.tsx`, `src/components/orders/` (`OrdersTable`, `OrderCards`, `orderFields`),
`src/router/loaders/orders.ts`, `src/utils/parsePage.ts` (moved out of `productFilters`).
Tests that open `/orders` now answer with orders and expect "Your Orders".

- The orders mockups match pixel for pixel at 390, 640, 768 and 1280 px in both themes (Chromium,
  devtools button hidden). Cards are description lists; long words wrap inside them.
- One live run, agreed with the user: guest login and a second test order, which appeared first.
  `sort=createdAt:asc` returned the same order, so no `sort` is sent (`SPEC.md` 6.3).
- Pagination was not verified live: the guest account has fewer than 10 orders and the API ignores
  `pageSize`.

## Orders table without a horizontal scrollbar (fix after 8.2)

Reported by the user: with the mockups' `whitespace-nowrap` the table scrolled sideways up to
about 900 px. Now text wraps and cells are narrower below `md` (`SPEC.md` 9.8). Checked in
Chromium with the mockup data every 4 px from 640 to 1100 px; the pages still match the mockups
at 390, 1024 and 1280 px. `wrap-anywhere` on every name and address was rejected: it cut ordinary
words.

## Login submitted once (code review fix)

Found in a code review: three quick Enters on the login form sent three requests and showed three
notifications, after success and after a wrong password. `src/router/actions/login.ts` now uses
`createSingleFlight`, as checkout and registration do. Checked in Chromium with a mocked API.

## Code review follow-up (task 8.3)

Points 10, 11 and 13 of the review. No behaviour changes.

- 10: removed the unused `ApiErrorResponse` type, corrected two comments that still called orders
  unverified, wrapped three comments longer than 100 characters.
- 11: `src/test/renderApp.tsx` builds the app for the tests of all pages and the router, and
  `setupAppTests()` holds the shared preparation and cleanup. The same 598 tests run, with the same
  assertion lines.
- 13: `SPEC.md` no longer calls itself an unimplemented draft, section 4.2 matches the files, and the
  departures from the mockups are listed in the new section 3.6, which section 15 now refers to.

Points 2-9, also without behaviour changes:

- 2: `src/store/storage.ts` reads, writes and validates `localStorage`; `persistence.ts` keeps the
  initial state and the listener. The theme script now mirrors `storage.ts`.
- 3, 4: `isValidAmount`, `range`, `calculateLineTotal` and `parsePositiveInt` replace repeated
  code; `parsePage.ts` and `parseProductId.ts` are gone.
- 5, 6: `EmptyBag` for the three empty views; `CARD_SURFACE` for `Card` and the product cards.
- 7: the checkout action calls `placeOrder`, with `try`/`catch`.
- 8: `formatDateParts` gives the orders table the time and the day, so it no longer splits text.
- 9: `useRestoreFieldFocus` holds the focus handling of the filters.
- The committed and the refactored production builds gave identical screenshots with a mocked
  API (10 states, both themes, 390, 640 and 1280 px, Chromium).

Points 12, 14, 15 and 16 are not done.

## Visual and responsive pass (task 9.1, review points 12 and 14)

`scripts/screenshots.mjs` and `scripts/mockup-states.mjs` replace the temporary scripts used
before, so the comparisons can be repeated from the repository (`SPEC.md` 3.5).
`src/components/layout/AuthSkeleton.tsx` and the router: `/login` and `/register` show a skeleton
on the first load instead of an empty page (`SPEC.md` 10).

- All 19 mockups and the open mobile menu were compared in both themes at 390, 768 and 1280 px (the
  menu without 1280), full page, in headless Chromium. Firefox and Safari were not checked.
- Accepted differences: the dark background of login and register in the dark theme, and the
  wrapping orders table at 768 px. Everything else matched pixel for pixel.
- Some runs reported small differences in text smoothing, each time in another state. The user
  accepts them; the cause was not found.
- One mockup inconsistency: the carousel of `index.html` shows other products than the first five
  of its grid, so the script aligns it with the grid, as the data comes from the API.
- Found and fixed: a long company name made the page scroll sideways below 400 px (list rows,
  product detail, cart). No horizontal scrolling is left at any checked width.

## Requested changes before 9.2

- Notifications close after 2 seconds instead of 3 (`SPEC.md` 11).
- The image of a cart line links to its product with `?color=`; the product page selects that
  color and ignores one the product does not have (`SPEC.md` 9.5, 9.6).

## Accessibility pass (task 9.2)

- Document titles through `useDocumentTitle` on every page and error view.
- Focus is kept: after **Remove** in the cart (`useFocusAfterRemoval`), after paging
  (`useFocusAfterPaging`), after a rejected login or order (`useKeepSubmitterFocus`) and after a
  link in the mobile menu.
- Amount changes of one line share a `toastId`; breadcrumb separators are `aria-hidden`.
- Checked in Chromium with a mocked API: names, `alt` texts, one `h1`, no duplicate ids and a
  visible focus ring on every Tab stop of 11 pages at 1280 and 390 px, and the focus after each
  action. Moved focus shows no outline after a mouse click. No screen reader, Firefox or Safari.
- The final comparison with the mockups showed only the random text smoothing differences of task
  9.1; every affected state matched in a repeated run. No horizontal scrolling.
- Contrast (not changed, needs a decision). Light: gray `#8b8680` 3.0-3.6:1, gold `#c9a84c`
  1.9-2.3:1. Dark: gray 3.1-4.2:1; gold passes. Closest colors reaching 4.5:1: light gray
  `#6e6a65`, light gold `#7d682f`, dark gray `#a9a5a1`.
- Not done, not in `SPEC.md`: `Escape` does not close the mobile menu, there is no "skip to
  content" link, and product cards use `h3` directly under the page `h1`.

## Text contrast (decided after 9.2)

The user chose to fix the contrast. `src/index.css` gives `text-surface` and `text-secondary` their
own colors through `--text-color-*`, so class names, backgrounds and borders stay as in the mockups.
Light: gray `#6a6661`, gold `#7d682f`. Dark: gray `#aaa6a2`, gold unchanged. Both grays are a step
away from the first proposal, for the hover background of **Prev**/**Next** and the 90% labels.

- `src/themeContrast.test.ts` computes the ratios; `vite.config.ts` lets tests read `index.css`.
- Measured in Chromium on 13 page states in both themes: only the decorative "/" and "..." are
  below 4.5:1.
- `scripts/screenshots.mjs` sets the mockup colors while comparing; everything else still matches,
  apart from the random text smoothing.

## Checkout button text (user change)

The user capitalised the button: "Place your order". Tests look for the new text, `SPEC.md` 3.6
lists it as a departure from `checkout.html`, and the comparison script changes the mockup text the
same way.

## Mobile menu closes on Escape (decided after 9.2)

`NavBar` closes the menu on `Escape` and gives the focus back to the menu button (`SPEC.md` 9.1).

## Lint plugins (review point 15, approved)

Added `@typescript-eslint/eslint-plugin` 8 and `eslint-plugin-react-hooks` 7 with their recommended
rules; `STACK.md` lists them. The existing code had no findings; a temporary broken file confirmed
the rules are active. The workaround type in `FormRange` is gone. No installed version changed.

## Unused Tailwind config removed (review point 16, approved)

Tailwind v4 never loaded `tailwind.config.js`: the theme is in `src/index.css`. The file and its
entries in `STACK.md` are gone. The built CSS is byte for byte the same, and Prettier still sorts
classes (it reads `src/index.css`).

## Product color in the address (task 6.3)

Route `products/:productId/:colorId?` (`SPEC.md` 9.5, 9.6); it replaces `?color=`. `ColorPicker` is
controlled by the page, which reads the color from the address. Cart lines got an optional
`colorId`; orders therefore send it inside `cartItems`.

- All 21 products have 5 colors (checked with public reads); the code uses the list length.
- A color click replaces the history entry and the product loader does not run for it.
- A test now waits for the selection after a click: it appears after the router navigation.
- Checked in Chromium with a mocked API: keyboard and mouse choice, reload, invalid numbers, the
  way from the cart to the product and back. Product and cart mockups still match.

## Scrollbar flashing on the orders table (bug)

Reported by the user: with many orders a vertical scrollbar showed for a moment while the table
loaded. `overflow-x-auto` also makes the box scroll vertically, and rows animate in from 16 px
lower. Fixed with `overflow-y-hidden` in `OrdersTable`. The mockup has the same flaw. Measured in
Chromium with visible scrollbars and 10 mocked orders: before, about 1.1 s; after, no frame.

## Deprecated `FormEvent` (pre-deployment review, point N2)

`useKeepSubmitterFocus` takes React's `SubmitEvent` instead of the deprecated `FormEvent`, so the
cast of `nativeEvent` is gone. No behaviour change: the production build is byte for byte the same.

## Mockup tests removed (user request)

Removed the 49 tests that read `.docs/ui/html_mockup/` and their helper `src/test/mockup.ts`; two
behaviour tests of the orders table stayed. The tests no longer need the mockup files. Without the
removed assertions no test notices if these are lost: `overflow-y-hidden` and the narrower cells of
the orders table, wrapping of long words (order cards, cart lines, product cards, list rows,
product page), the focus outlines of swatches and slides, and the height of the cart image link.
`scripts/screenshots.mjs` and the documents that name the mockups are unchanged.

## Layout tests without mockups (user request)

Added 11 tests for what only the removed mockup tests protected: the orders table (no vertical
scrollbar, narrow cells, which columns stay on one line), wrapping of long words, the focus
outlines of swatches and slides, and the height of the cart image link. jsdom has no layout, so
they assert the classes the layout depends on. Checked by breaking each behaviour in a copy of the
project: every one makes a test fail. The cut off long username never had a test.

## Mockup scripts removed, documents updated (user request)

Removed `scripts/screenshots.mjs` and `scripts/mockup-states.mjs`. The mockups are no longer a
source of truth: `SPEC.md` (2, 3, 10, 12, 13, 15), `AGENTS.md` (1, 3, 6), `CLAUDE.md` and
`STACK.md` (Definition of Done) now take the application as built as the reference for its look.
The mockup folder itself stays.

## Acceptance of version 1 (task 9.3)

Version `1.0.0` (`package.json`, `package-lock.json`). Every criterion of `SPEC.md` 15 was checked
on the production build (`npm run preview`) in headless Chromium.

| Criterion                                                | Result | How it was checked                          |
| -------------------------------------------------------- | ------ | ------------------------------------------- |
| Pages in both themes and widths, choices of 3.6          | pass   | mocked API                                  |
| A new user registers, logs in, orders and sees the order | pass   | live API, one new account and one order     |
| Guest login works                                        | pass   | live API, one login                         |
| Checkout and Orders unreachable and hidden if logged out | pass   | mocked API                                  |
| Session, theme, layout, cart survive reload; per user    | pass   | mocked API, two users and anonymous         |
| A visited products page makes no request for 5 minutes   | pass   | mocked API and clock; one request after 5.5 |
| Every action of section 11 shows its toast               | pass   | mocked API, including the failures          |
| `test:run`, `typecheck`, `lint`, `prettier`, `build`     | pass   | 637 tests                                   |

- Layout: 15 page states and the mobile menu in both themes; no horizontal scrolling, measured
  every 8 px from 320 to 1280 px; screenshots at 390, 768 and 1280 px were looked through.
- The live run did not repeat the logout of the new account and its empty cart after the order: a
  mistake in the check script ended its browser first. Both passed with the mocked API.
- Not checked: Firefox, Safari, real devices, a screen reader.
- Outside section 15: **Logout** is not disabled while submitting, unlike section 5.3 says.

## Logout disabled while submitting (found in 9.3)

`TopBar` disables **Logout** while its own form is being sent, as `SPEC.md` 5.3 asks; other
navigations leave it enabled. The logout action does not wait for anything, so in the app
**Login** and **Register** replace the button before the disabled state is drawn (checked in
Chromium). The test holds the action open; the rule matters if logging out ever waits.

## Focus after logging out

The **Logout** button disappears on logout and took the focus with it. `useFocusAfterLogout` in
`src/components/layout/` now moves it to the **Login** link (`SPEC.md` 9.1, 12). A session that
ends in another way leaves the focus where it is.

## Redesign: colors, fonts and header (task 10.1)

- New palette for both themes under the old token names, plus `--color-rack` and `--focus-ring`
  (`src/index.css`, `SPEC.md` 3.2). Archivo replaces Playfair Display and Inter (`index.html`),
  with tabular figures. The favicon follows.
- `src/components/ui/tagMark.ts` holds the tag mark: hover, keyboard focus and the current page.
- Header: cobalt top bar, the store name as the logo, tag navigation also in the mobile menu, cobalt
  cart badge.
- A global focus ring replaces the browser's own. The carousel takes the yellow one, because cobalt
  was weak on photos.
- The entry animation is a 200 ms fade of the whole list; `entryDelay.ts` and the `index` props it
  needed are removed. The two tests of the stagger now check that there is none.
- `themeContrast.test.ts` checks the new colors; the check of gold text on the dark bar is replaced
  by checks of text on the rack, of tags and of the focus ring.
- Not redesigned yet: buttons, cards, form fields and page layouts. They only take the new colors.
- Checked in headless Chromium with a mocked API: contrast of 1602 texts on 15 page states in both
  themes, no horizontal scrolling from 320 to 1280 px, header hover states, focus ring colors.
- Not checked: Firefox, Safari, real devices, a screen reader.

## Redesign: home page with department racks (task 10.2)

- `Home.tsx`: a cobalt rack with the new heading and one bay per category (`DepartmentRack`,
  `DepartmentBay`), then the **Featured** shelf, hidden when empty (`SPEC.md` 9.2).
- A bay reads its department with `productsListQuery`, the query of the product list. The loader
  still waits only for the featured products, so the page does not wait for five more requests.
- The bay photo is of a product that is not featured, so the shelf below does not repeat it.
- `ProductCard` is a tag (title, company, price, color dots); the product list uses it too.
  `ProductGrid` takes the number of wide columns.
- Removed with the carousel: `HeroCarousel` and its tests, `useReducedMotion`, the two chevron
  icons. The hero button **Our Products** is gone too; the navigation leads to all products.
- Tests: the fake API adapter can answer by request. The marker of the list layout in
  `Products.test.tsx` changed, because grid cards now show the company too.
- Checked in headless Chromium: all bays visible at 1280x720 and 390x844, no movement when the
  data arrives, a failed and an empty department, no request when a bay is opened, contrast and no
  horizontal scrolling on the home and products pages in both themes (mocked API); the real
  catalogue was viewed with read-only requests.
- Known: the first-load skeleton still has the old shape (task 10.6). On a 320x568 screen the last
  bay and a half are below the fold.

## Redesign: back to the palette of DESIGN.md (user request)

- The colors of version 1, which are those of `DESIGN.md`, replace the cobalt and yellow palette.
  Layout, font, tag mark and focus handling stay.
- The home page rack, which version 1 did not have, has a quiet sand ground (`--color-hero`): gold
  mixed into the beige of the page, with dark text. The top bar is charcoal again; its buttons and
  the card prices are gold.
- The user rejected charcoal there as grey, and then dark gold as too loud.
- `themeContrast.test.ts` now also holds the palette values.
- Task 10.3 was built and then discarded by the user; it is not done.
- Checked in headless Chromium: contrast of 1698 texts on 15 page states in both themes, no
  horizontal scrolling, hover and focus colors.

## Redesign closed after task 10.2 (user)

Tasks 10.3-10.7 are dropped; documents only. What stays as it is:

- About keeps the lorem ipsum (`SPEC.md` Q6).
- The first-load skeleton has the shape of the old pages, so the home page changes shape when it
  replaces the skeleton.
- `DESIGN.md` still held the real estate template; it was rewritten later (see below).
- The acceptance criteria of `SPEC.md` 15 were not run again as a whole after the redesign.

## Quieter main menu (user request)

The current page, hover and keyboard focus in the main menu, desktop and mobile, use a light gold
tint instead of the solid gold tag (`tagMark.ts`, `SPEC.md` 3.6). The current page is also bold. The
focus outline stays, 1 px in the darker gold, so the keyboard position remains visible. The logo,
the top bar, the header icons and the product tags keep the solid mark.

## Quieter home page ground in the dark theme (user request)

`--color-hero` of the dark theme is `#393733` instead of `#454136`: barely warm and close to the page
(`#333333`). The light theme is unchanged. `themeContrast.test.ts` holds it to a smaller difference
than in the light theme.

## Lighter gray home page ground in the dark theme (user request)

`--color-hero` of the dark theme is the neutral gray `#474747` instead of `#393733`, so the section
stands out from the page a little more. The test that held it very close to the page now asks for a
neutral gray lighter than the page.

## DESIGN.md rewritten for ComfyStore (user request)

`DESIGN.md` now describes the application as built, in the canonical sections of the format: colors
of both themes, Archivo, layout, depth and motion, shapes, components and rules. The real estate
template it replaced is only credited as the origin of the palette. This does the document part of
the dropped task 10.7.

## Home page ground like the striped order rows, dark theme (user request)

`--color-hero` of the dark theme is `#3b3b3a`, the color seen in every other row of the orders table
(`surface` at 10% over the page), measured in the browser. It replaces `#474747`. Documents:
`SPEC.md` 3.2, `DESIGN.md`.

## Category in the product list address (user request)

`/products/Sofas` replaces `/products?category=Sofas`. The other filters stay in the parameters.

- Product pages already used `/products/:productId`, so one route serves both
  (`products/:productOrCategory?/:colorId?`): a number is a product, a word is a category (user's
  choice over `/products/category/…` and over moving the product page).
- `loaders/productsSection.ts` and `pages/ProductsSection.tsx` choose between the list and the
  product; the pages themselves did not change. One route also keeps the list mounted when the
  category changes, so the focus survives a search.
- The filter form is still a plain GET form. The loader moves its `category` parameter, and that of
  old links, into the path with a redirect (user: redirect old links).
- An unknown category is a 404 "Page not found" (user). Names must match the capitals of the API,
  although the API itself ignores them. So `/products/abc` no longer says "Product not found".
- `addToCart` and the product loader read the renamed route parameter.
- Checked in the browser with read-only requests to the real API: bays, search, Enter, back, paging,
  old links, unknown category and product, and no new request when a bay is opened.
- A deployment still needs the rewrite to `index.html`, or these addresses fail on a reload.

## Deployment on Render (user request)

`render.yaml` describes a static site (Blueprint). The project was not ready to publish: no rewrite
to `index.html`, no Node version, and the documents said "locally only".

- Build `npm ci --include=dev && npm run build`, publish `dist`. `--include=dev` because Vite and
  TypeScript are development dependencies and the host may set `NODE_ENV=production`.
- `NODE_VERSION=22.22.3` (the project needs 22.22+; `22.22.3` exists on nodejs.org). `HUSKY=0`
  skips the Git hooks, which a build does not need.
- Rewrite `/*` to `/index.html`, so a reload under `/products/Sofas` or `/cart` does not give 404.
  Side effect: a missing file under `/assets/` also gets `index.html`, so a tab left open on an old
  version fails to load a lazy page after a new deploy (known point H1 of the audit, not solved).
- Documents: `SPEC.md` 1 and 6.3 (CORS answered for a Render origin), `AGENTS.md`, `CLAUDE.md`,
  `PRODUCT.md` (Render instead of Vercel).
- Not checked: a real deployment, and whether Render accepts the file as written. The guest
  account was decided in the next entry.

## Public guest account on the published site (user decision)

The user allows the guest account in `src/config.ts` to stay public after publication on Render.
This is the confirmation `AGENTS.md` section 8 asks for. No code changed.

- Every visitor can sign in with **Guest User** and sees the orders of every other visitor who did
  the same. Orders placed with it stay in the third-party database.
- The password is readable in the built JavaScript. It protects nothing, so it must never be reused
  for any other account.
- A visitor can still type real data into the checkout form, which goes to the third-party API. The
  app says nothing about it. Open, not raised by the user.

## Disabled look of Prev and Next (user request)

**Prev** on the first page and **Next** on the last were already inert and `aria-disabled`, but
looked like the active ones. They now look disabled too: text `surface` at 50%, no hover background,
`not-allowed` cursor (`Pagination.tsx`, tests in `Pagination.test.tsx`). `SPEC.md` 9.10 said "the look
is unchanged"; changed at the user's request.

- They stay links with `aria-disabled`, not buttons with `disabled`, as already decided (section
  "Decisions"): a disabled button cannot take the keyboard focus, so the focus would be lost. A real
  `disabled` was rejected for that reason.
- Disabled controls are exempt from the contrast rule (WCAG 1.4.3), so the faded text is not covered
  by `themeContrast.test.ts`.

## Home link on Login and Register, centered pagination on phones (user request)

1. **Back home** link under the form of **Login** and **Register** (`AuthForm.tsx`), below the
   existing link to the other page. These pages have no header (`AuthLayout`), so there was no way
   to the home page except the browser's back button. The label is the one of the error views.
2. The pagination row is centered below `sm` (640px) and stays at the right edge from `sm`
   (`Pagination.tsx`). "Mobile version" is read as the layout below `sm`, the one the pages already
   use for phones; the header menu changes at `lg`, which would also center it on tablets.
   It applies to the products list and to the orders, which share the component.

`SPEC.md` 9.9 and 9.10. Tests in `Auth.test.tsx` and `Pagination.test.tsx`.

## Component of the catch-all route (user request)

The route `path: '*'` in `router.tsx` has `Component: () => ErrorView({ kind: 'not-found' })`
instead of `() => null` (`src/router/notFoundRoute.test.tsx`).

- No change for the user: the loader of that route still throws 404, so the error boundary draws
  the same "Page not found" view and the component is never reached. It is there so the route
  shows the right view on its own, and the router no longer needs a placeholder.
- `ErrorView` is called as a function, as requested. It calls a hook, which then runs inside the
  anonymous component, so this works; `<ErrorView kind="not-found" />` is the usual form.
- Checked in the browser: `/abc`, `/cart/x`, `/products/1/2/3` show the view with the header, the
  title "Page not found · ComfyStore" and a working **Back home**; no warnings in the console.

## Error boundary of the catch-all route (user change)

The user replaced the component of the route `path: '*'` with its own
`ErrorBoundary: () => <ErrorView kind="not-found" />` (`router.tsx`). It supersedes the entry above.
The loader still throws 404 and the route's own boundary draws the view.

- Without a component the router did not warn in the console, in the production build or in the
  tests, so the placeholder is not needed (the old comment said it was).
- `notFoundRoute.test.tsx` now renders that boundary instead of a component.
- Checked on the build, served as Render serves it with the rewrite (a missing file gets
  `index.html`): `/abc`, `/some/deep/path`, `/cart/x`, `/products/1/2/3`, `/login/x` and a
  client-side move to `/nope` show "Page not found" with the header and **Back home**, and the
  console is clean. A real Render deployment was not checked.

## NotFound page (user request)

`src/pages/NotFound.tsx` is a page that shows `ErrorView` with the kind `not-found`. The route
`path: '*'` loads it with `lazy: page(() => import('../pages/NotFound'))`, like every other page,
and replaces the `ErrorBoundary` of the previous entry (`router.tsx`). Tests: `NotFound.test.tsx`
(replaces `notFoundRoute.test.tsx`) and `router.test.ts`, where the catch-all route now counts
among the 9 lazy pages. `SPEC.md` 5.1.

- The loader still throws 404, so the error boundary of the layout draws the view and the page
  itself is not shown. The router starts loading the page code next to the loader anyway, so every
  unknown address downloads one more file, `NotFound-*.js` (0.15 kB, as the build shows).
- `NotFound` is written as `<ErrorView kind="not-found" />`, not as a call `ErrorView({...})`.
  A call would run the hook of `ErrorView` in another component, which works but is not the usual
  form, so a page component should not do it.
- Checked on the build, served as Render serves it with the rewrite: `/abc`, `/some/deep/path`,
  `/cart/x`, `/products/1/2/3`, `/login/x` and a client-side move to `/nope` show "Page not found"
  with the header and **Back home**; the console is clean. A real Render deployment was not
  checked.

## Catch-all route without a loader (user change)

The user commented out the loader of the route `path: '*'`, which threw 404. The route now draws its
own `NotFound` page directly, with no error in the router. It supersedes the notes of the previous
entry about the loader and the extra download.

- Because of it: the import `data` is gone from `router.tsx` (unused, so `tsc` and ESLint failed),
  and the test of `App.test.tsx` that expected a 404 error in the router state now expects the
  "Page not found" view and no router error. What the user sees is covered, as before, by
  `errors.test.tsx`.
- The view, the header, the title and **Back home** are the same. Checked on the build, served as
  Render serves it with the rewrite: `/abc`, `/some/deep/path`, `/cart/x`, `/products/1/2/3`,
  `/login/x` and a client-side move to `/nope`; the console is clean.
- Not the same: the page no longer reports a 404 in the router. That is not an HTTP status, and the
  host answers 200 with the rewrite anyway, so nothing outside the app can tell the difference.

## Static 404.html (user request)

`public/404.html`: a plain page with the heading "Page not found", one sentence and **Back home**,
for a host that answers an address without a file with its own 404 page. Vite copies `public/` to
`dist/` (checked: `dist/404.html` is identical).

- It does not use the app: no JavaScript, no header, own small inline styles with the palette
  (`#f5f0e8` and charcoal text, the dark scheme follows `prefers-color-scheme`, not the theme button).
  So it is not the same view as the one inside the app, only the same message.
- Checked in Chromium on a small server that answers a missing file with this page and status 404:
  light and dark at 390 and 1280 px, no horizontal scrolling, **Back home** leads to `/`.
- **On Render it is not reached while the rewrite `/*` to `/index.html` of `render.yaml` is on**:
  every address without a file is rewritten to the app, which draws its own "Page not found". Not
  checked: whether Render serves a `404.html` at all (its page about rewrites does not mention it).
- Not changed: `render.yaml`. To make Render use this file, the rewrite would have to be limited to
  the addresses of the app.

## Icon on the static 404.html (user request)

`public/404.html` now has the same icon as the error views of the app: the magnifier with a cross
(`LuSearchX` of `react-icons`, copied as inline SVG, since the page has no JavaScript) in a round
64 px circle (`surface` at 10%), above the heading.

- Compared with the "Page not found" view of the app in Chromium, light and dark, at 1280 px: the
  circle (64 px), the gap to the heading (24 px), the heading (24 px, bold) and all colors match; the
  button was 42 px high and is now 48 px, like in the app, after `line-height: 1.5rem`.
- Still different on purpose: no header, and the font is the system one, because loading Archivo
  would need a request to Google Fonts from a page that is meant to work alone.

## noindex in index.html (user request)

`index.html` has `<meta name="robots" content="noindex" />`, so search engines that respect it do
not index the published store (`SPEC.md` 1). Not added: `robots.txt`.

- `noindex` is a request, like `robots.txt`: bots that ignore it still read the page, and a page
  already in an index leaves it only after the next visit of the bot.
- It needs no change on the host, because every address is served as `index.html`, so the tag is
  present under every path of the app. `public/404.html` got the same tag later (see "noindex in
  404.html").
- A `robots.txt` with `Disallow: /` would stop bots from reading the page and so from seeing
  `noindex`; the two should not be combined.

## noindex in 404.html (user request)

`public/404.html` has the same `<meta name="robots" content="noindex" />` as `index.html`. A host
answers an address without a file with this page and status 404, which search engines normally do
not index; the tag also covers a host that answers it with 200. `SPEC.md` 10 and 1 are unchanged.

## Tests in tests/ folders (user request)

All 59 test files (`*.test.ts` and `*.test.tsx`) moved into a `tests/` folder inside the folder
they were in, on the branch `chore/tests-folders`. Only import paths changed in them.
Updated: `SPEC.md` 4.2 and 12, `STACK.md` (directory structure, TDD convention), `DESIGN.md`.

- `src/test/` (helpers, fixtures, setup) is renamed to `src/test-utils/` (user decision), so it is
  not mistaken for `src/tests/` (tests of the files directly in `src/`). Imports and `setupFiles`
  in `vite.config.ts` follow; the test of `renderWithProviders` is in `src/test-utils/tests/`.
- `STACK.md` sections 5 and 6 keep `src/test/`, as they describe the initial scaffold.
- Older entries of this file keep the paths they had at the time.

## Vulnerable development packages (user request)

`npm install` reported 7 vulnerabilities (1 critical), all in development tools, none in the built
app. Now `npm audit` reports 0.

- `npm audit fix`: `cross-spawn` 7.0.6 to 7.1.2 (critical, affects Windows) and `minimatch` 11.0.9
  to 11.0.10 (low). Only `package-lock.json` changed.
- The 5 moderate ones came from ESLint 8 (`file-entry-cache` 6, `flat-cache` 3, `rimraf` 3,
  `glob` 7). `package.json` overrides `file-entry-cache` to `^8.0.0` (`STACK.md`, ESLint note).
- Rejected: `npm audit fix --force` (ESLint 10), because `eslint-plugin-react` 7.37.5 does not
  declare support for it and the config would have to move to the flat format.
- Open: ESLint 8 is no longer supported by its authors; ESLint 9 is marked the same way.

## TypeScript 6

TypeScript 7 does not expose the compiler API that `@typescript-eslint/parser` needs,
so the project pins `typescript@^6` (see `STACK.md`, section 3).
