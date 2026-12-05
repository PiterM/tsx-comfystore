# ComfyStore — Project Specification

This document describes what the application does. What is already built, task by task, is
tracked in `PLAN.md`.

## 1. Goal and scope

An online furniture store front end. It runs locally (`npm run dev` / `npm run preview`) and can be
published as a static site on Render (`render.yaml`): build `npm ci --include=dev && npm run build`,
publish `dist`, Node 22.22 or newer, and every address rewritten to `index.html`, because the router
runs in the browser. No own backend. Product data and product images come from the public API. `index.html` has
`<meta name="robots" content="noindex">`, so search engines should not index the demo store.

In scope: home, about, product catalogue with filters, product detail, cart, registration,
login (including a guest user), checkout, order history, light/dark theme, grid/list layout,
error pages, toast notifications.

Out of scope: payments, order editing or cancelling, profile editing, password reset, admin,
internationalisation, SSR, SEO, end-to-end tests.

## 2. Sources of truth

How we work is defined in `AGENTS.md`. The order below ranks sources for what we build.

| Priority | Source                        | Decides                                               |
| -------- | ----------------------------- | ----------------------------------------------------- |
| 1        | This file                     | behaviour, architecture                               |
| 2        | The application as built      | look: classes, spacing, icons, UI texts               |
| 3        | `STACK.md`                    | stack, conventions, TDD, Definition of Done           |
| 4        | `.docs/api.md` + the live API | data contract                                         |
| 5        | `DESIGN.md`                   | guidance for new elements that have no existing model |

The HTML mockups in `.docs/ui/html_mockup/` were the model for version 1. They no longer matter:
the application is not compared with them (user decision).

The UI language is English. Code comments are in Polish (`STACK.md`).

## 3. Visual design

### 3.1 Rules

- Follow the Tailwind classes already used. Do not restyle with daisyUI components.
- Icons are own components in `src/components/icons/`; `react-icons` is used for the error views.
- Product images come from `attributes.image`.
- About keeps its placeholder paragraph (Q6).
- Lists fade in with `animate-entry`: 200 ms, ease-out, the whole list at once, so that browsing is
  not delayed. It is disabled under `prefers-reduced-motion`.
- There is no footer.
- Responsive layout uses the `sm`, `md` and `lg` breakpoints.

### 3.2 Design tokens

Colors, fonts and `shadow-card` are defined in `src/index.css`. The header and the home page follow
the "Open Storage" direction (`PLAN.md`, stage 10); the other pages keep their layout. The colors
are the palette of `DESIGN.md`.

| Token       | Role                                                            | Color                     |
| ----------- | --------------------------------------------------------------- | ------------------------- |
| `primary`   | beige: light page background, light text                        | `#f5f0e8`                 |
| `secondary` | gold, also the tag mark                                         | `#c9a84c`                 |
| `tertiary`  | dark gray: text; dark page background                           | `#333333`                 |
| `neutral`   | white                                                           | `#ffffff`                 |
| `surface`   | warm gray of borders and tints                                  | `#8b8680`                 |
| `accent`    | charcoal: dark cards, dark text on a tag, dark buttons in light | `#1a1a1a`                 |
| `rack`      | charcoal of the top bar                                         | `#1a1a1a`                 |
| `hero`      | quiet sand ground of the home page rack                         | `#ece2c9`, dark `#3b3b3a` |

Headings and text use one font, Archivo (Google Fonts), with tabular figures. Text selection is gold, and the keyboard focus ring is charcoal in the
light theme, gold in the dark one and on the rack.

### 3.3 Tailwind and daisyUI

- Tailwind v4: buttons need `cursor: pointer` restored.
- The daisyUI `dracula` theme sets `color-scheme: dark`, which changes native select, range and
  checkbox rendering, so `color-scheme: light` is forced.
- daisyUI base styles (root background, text color, scrollbar) are overridden in `src/index.css`.
- daisyUI also ships component classes; own class names must not collide with them.

### 3.4 Theme

- Light is `data-theme="winter"`, dark is `data-theme="dracula"` on `<html>`. `dark:` classes
  are bound to `dracula` in `src/index.css`.
- The header button toggles the theme and shows the moon icon in light mode, sun in dark mode.
- Without a stored preference, follow `prefers-color-scheme`.
- A small inline script in `index.html` applies the theme before first paint.
- `/login` and `/register` have no theme button. In dark mode their page background is dark
  (`dark:bg-tertiary`), as on other pages (Q5).

### 3.5 Verification

UI changes are checked in the running app, in light and dark, at 390, 768 and 1280 px, with no
horizontal scrolling from 320 px. A headless browser installed outside the project may be used; it
is not a dependency or a test tool. Unit tests cannot measure layout, so they assert the classes
it depends on.

### 3.6 Deliberate styling choices

Easy to lose in a restyle, so they are listed here.

| Where                          | Choice                                                                                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/login`, `/register`          | dark page background in the dark theme (section 3.4, Q5)                                                                                               |
| gray and accent text           | own text shades, for a contrast of at least 4.5:1 (section 12)                                                                                         |
| checkout button                | reads "Place your order"                                                                                                                               |
| orders table                   | text wraps and cells are narrower below `md` (section 9.8)                                                                                             |
| order cards, cart lines        | a very long word wraps instead of leaving its box                                                                                                      |
| product titles                 | the same, on cards, list rows and the detail page                                                                                                      |
| company names                  | the same, on cards, list rows, the detail page and cart lines                                                                                          |
| header                         | a very long username is cut off with an ellipsis                                                                                                       |
| color swatches                 | own dashed keyboard focus outline                                                                                                                      |
| main menu                      | quiet highlight: a light gold tint for the current page (also bold), a lighter one for hover and keyboard focus, with a thin darker gold focus outline |
| header logo, top bar, icons    | hover and keyboard focus are marked as a gold tag                                                                                                      |
| header cart badge              | charcoal in the light theme; gold with a dark ring in the dark one                                                                                     |
| department bays, product cards | the label under the photo is a tag: gold on hover and keyboard focus, never over the photo                                                             |

## 4. Architecture

### 4.1 Responsibilities

| Concern                                     | Tool                                    |
| ------------------------------------------- | --------------------------------------- |
| Routing, data loading, mutations, guards    | React Router 8, Data mode               |
| HTTP                                        | one shared `axios` instance             |
| Server data cache (products, orders)        | TanStack Query                          |
| Application state (user, preferences, cart) | Redux Toolkit: `userSlice`, `cartSlice` |
| Persistence                                 | `localStorage`                          |
| Notifications                               | `react-toastify`                        |
| Dates                                       | `dayjs`                                 |

**Data flow.** Route loaders read data with `queryClient.query(options)`, which returns cached
data while it is fresh and fetches again after `staleTime` or invalidation; actions perform
mutations. Do not use the deprecated `ensureQueryData`: it returns invalidated data. Products
and orders live in the React Query cache and reach components through loader data and queries.
They are **not** copied into Redux. Redux holds what the user owns: session, preferences and
cart. This was confirmed by the user (Q1).

Components never call `axios` directly.

### 4.2 Directory structure

```
src/
├── api/          client.ts, auth.ts, products.ts, orders.ts, types.ts, isRejectedToken.ts
├── queries/      queryClient.ts, products.ts, orders.ts
├── store/        store.ts, hooks.ts, userSlice.ts, cartSlice.ts, storage.ts, persistence.ts
├── router/       router.tsx, context.ts, endSession.ts, isProductAddress.ts, middleware/,
│                 loaders/, actions/
├── layouts/      RootLayout.tsx, MainLayout.tsx, AuthLayout.tsx
├── pages/        one file per route
├── components/   ui/, layout/, products/, cart/, orders/, auth/, errors/, icons/
├── utils/        authValidation.ts, cartTotals.ts, formatDate.ts, formatPrice.ts,
│                 formatProductCount.ts, forms.ts, isRecord.ts, isValidAmount.ts, pagination.ts,
│                 parsePositiveInt.ts, productFilters.ts, productsPath.ts, range.ts,
│                 safeRedirect.ts, toastsReady.ts
├── config.ts     API base URL, tax rate, shipping fee, limits, guest account
├── test-utils/   setup.ts, renderApp.tsx, renderWithProviders.tsx, fakeAdapter.ts,
│                 fixtures/
├── App.tsx       providers + RouterProvider
├── setupApp.ts   creates and connects the store, the query client and the API token
├── main.tsx      entry point
└── index.css     design tokens and global styles
```

Tests (`*.test.ts(x)`) sit in a `tests/` folder inside the folder of the code they cover. Test
helpers and fixtures are in `src/test-utils/`. Tests of the whole application use `renderApp` and
`setupAppTests` from `src/test-utils/renderApp.tsx`.

### 4.3 Providers

`Redux Provider` > `QueryClientProvider` > `RouterProvider` (from `react-router/dom`), with
`ToastContainer` and `ReactQueryDevtools` beside the router.

## 5. Routing

### 5.1 Route tree

| Path                             | Layout  | Loader                   | Action                     | Middleware    |
| -------------------------------- | ------- | ------------------------ | -------------------------- | ------------- |
| `/`                              | Main    | featured products        |                            |               |
| `/about`                         | Main    |                          |                            |               |
| `/products/:category?`           | Main    | filtered, paged products |                            |               |
| `/products/:productId/:colorId?` | Main    | one product              | add to cart                |               |
| `/cart`                          | Main    |                          | update amount, remove item |               |
| `/checkout`                      | Main    |                          | place order                | `requireAuth` |
| `/orders`                        | Main    | orders page              |                            | `requireAuth` |
| `/login`                         | Auth    |                          | login, guest login         | `guestOnly`   |
| `/register`                      | Auth    |                          | register                   | `guestOnly`   |
| `/logout`                        | (no UI) |                          | logout (POST only)         |               |
| `*`                              | Main    | `NotFound`               |                            |               |

- Both kinds of `/products/…` address have the same shape, so one route serves them
  (`products/:productOrCategory?/:colorId?`): a positive whole number is a product, any other word
  is a category. One route also keeps the list mounted when the category changes, so the focus
  stays after a search. Categories have no sub-pages.
- `RootLayout`: scroll restoration, global pending indicator, root `ErrorBoundary`.
- `MainLayout`: header + `<main>` + nested `ErrorBoundary`, so errors keep the navigation.
- `AuthLayout`: centered card without header.
- Page components are downloaded on demand (`route.lazy`). Layouts, error views and loaders stay
  in the main bundle, so data loads in parallel with the page code.

### 5.2 Router context and middleware

The store and the query client are passed to loaders, actions and middleware through the
router context (`createContext`, `getContext`), not imported as singletons. This keeps them
replaceable in tests.

- `requireAuth`: no token -> info toast "Please log in to continue" and redirect to
  `/login?redirectTo=<path>`.
- `guestOnly`: token present -> redirect to `/`.

`redirectTo` is accepted only if it is a relative in-app path.

### 5.3 Actions

Forms use `<Form>` or `useFetcher`. Multiple operations on one route are told apart by an
`intent` field. Actions validate input, call the API or dispatch to the store, show the toast
and return field errors or a redirect. Submit buttons are disabled while submitting.

## 6. Data layer

### 6.1 HTTP client

- Base URL `https://strapi-store-server.onrender.com/api`, overridable with `VITE_API_URL`.
- Timeout 60 s. The server is hosted on a free tier and the first request may be slow.
- The request interceptor adds `Authorization: Bearer <jwt>` only for `/orders`.
- API errors have the shape `{ data: null, error: { status, name, message, details } }`.
  Normalise them to one `ApiError` type.
- A 401 from an authenticated call clears the session, shows "Session expired" and redirects
  to `/login?redirectTo=<path>`. A 403 on orders is treated the same way. `requireAuth` does this
  for the loaders and actions of its routes.

### 6.2 Types (essentials)

```ts
type Product = {
  id: number
  attributes: {
    title: string
    company: string
    description: string
    category: string
    image: string
    price: string // cents, e.g. "3299" = $32.99
    shipping: boolean
    featured: boolean
    colors: string[] // hex
  }
}

type CartItem = {
  cartID: string // `${productID}${color}`
  productID: number
  title: string
  company: string
  image: string
  price: string // cents
  productColor: string
  colorId?: number // position of the color in the product, from 1; missing on older cart lines
  amount: number
}

type User = { id: number; username: string; email: string }
```

### 6.3 Observed API behaviour

Checked with public GET requests while writing this spec.

- Page size is fixed at 10; `pageSize` is ignored. 21 products, 3 pages.
- List responses include `meta.pagination`, `meta.categories`, `meta.companies`.
- `price` filter is in **cents**: the $1,000 slider maximum is `price=100000`.
- Sort values are `a-z`, `z-a`, `low`, `high`. The value `hight` (a typo) does not sort by
  descending price. Use `high`.
- An unknown product id returns 404. A non-numeric one (`/products/abc`) returns 500.
- `shipping` filters with any value, `off` included, so it is sent only when selected.
- `GET /orders` without a token returns 403, with an invalid token 401.
- CORS allows `http://localhost:5173`, and for a request from `https://comfystore.onrender.com` the
  API answered with that origin in `access-control-allow-origin`. Other origins were not checked.
- Login and register return `{ jwt, user }`. A rejected request returns 400 with a readable
  `error.message`, e.g. `Email or Username are already taken`, `Invalid identifier or password`.
- `POST /orders` returns 200 with a flat object (`id`, `name`, `address`, ...), without `data`.
- `GET /orders` returns `{ data: [{ id, attributes }], meta }` and pages with `page`.
  The list is newest first, 10 per page. `sort` and `pageSize` are accepted but ignored.

### 6.4 React Query

| Key                            | `staleTime` |
| ------------------------------ | ----------- |
| `['products', 'featured']`     | 5 min       |
| `['products', 'list', params]` | 5 min       |
| `['products', 'detail', id]`   | 5 min       |
| `['orders', userId, page]`     | 1 min       |

- A successful order invalidates `['orders', userId]`.
- Logout removes all `['orders']` entries.
- Queries retry once; 4xx responses are not retried.

## 7. State and persistence

### 7.1 `userSlice`

State: `{ user: User | null, token: string | null, theme: 'light' | 'dark',
productsLayout: 'grid' | 'list' }`.

Actions: `loginSucceeded`, `loggedOut`, `themeToggled`, `layoutChanged`, `preferencesLoaded`
(applies stored preferences when the owner changes).

### 7.2 `cartSlice`

State: `{ items: CartItem[] }`. Totals are derived with selectors, never stored.

Actions: `itemAdded`, `amountChanged`, `itemRemoved`, `cartCleared`, `cartLoaded`.

- Adding the same product in the same color increases the amount.
- Amount per line is 1–12. The product page offers 1–10, the cart 1–12.
  A merge that would exceed 12 is capped at 12 and the toast says so.
- `numItemsInCart` = sum of amounts. It is the header badge.
- Subtotal = sum of `price * amount`. Shipping = $0.00. Tax = 10% of subtotal, rounded to a
  cent. Order total = subtotal + shipping + tax.
- All arithmetic is in integer cents. Format with `en-US` USD (`$1,237.40`).

### 7.3 `localStorage`

| Key                      | Content                                  |
| ------------------------ | ---------------------------------------- |
| `comfystore:session`     | `{ user, token }`                        |
| `comfystore:preferences` | `{ [owner]: { theme, productsLayout } }` |
| `comfystore:carts`       | `{ [owner]: CartItem[] }`                |

`owner` is the user id, or `anonymous`.

- Preferences and carts survive logout and return on the next login of the same user.
- On login, the anonymous cart is merged into the user's cart and then emptied. A user without
  stored preferences inherits the current ones.
- On logout, the session is removed and the app switches to the anonymous cart and preferences.
- Writes happen in one store listener; reads are validated, and broken or missing data falls
  back to defaults without crashing.
- Passwords are never stored.

Storing the JWT in `localStorage` is acceptable because the app runs only locally.

## 8. Reusable components

| Component                                   | Used by                                  | Notes                                                  |
| ------------------------------------------- | ---------------------------------------- | ------------------------------------------------------ |
| `Header` (`TopBar`, `NavBar`, `MobileMenu`) | all Main pages                           | one nav item list for desktop and mobile               |
| `ThemeToggle`, `CartBadge`, `Logo`          | header                                   |                                                        |
| `PageContainer`                             | all Main pages                           | `max-w-7xl mx-auto px-4 sm:px-6`                       |
| `SectionTitle`                              | home, cart, checkout, orders             | heading + divider                                      |
| `Button`, `ButtonLink`                      | everywhere                               | variants `primary`, `outline`; `link` style for Remove |
| `FormInput`                                 | login, register, checkout, filters       | label + input + error text                             |
| `FormSelect`                                | filters, detail, cart                    | custom chevron                                         |
| `FormRange`, `FormCheckbox`                 | filters                                  |                                                        |
| `Card`                                      | filters, totals, auth, orders            |                                                        |
| `EmptyState`                                | cart, checkout, products, orders, errors | icon, title, text, action                              |
| `EmptyBag`                                  | cart, checkout, orders                   | empty state with **Browse Products**                   |
| `ProductCard`, `ProductListItem`            | home, products                           | the card is a tag: title, company, price, colors       |
| `ProductGrid`, `ProductList`                | home, products                           |                                                        |
| `ProductFilters`, `LayoutToggle`            | products                                 |                                                        |
| `DepartmentRack`, `DepartmentBay`           | home                                     | one bay per category of the API                        |
| `ColorPicker`                               | product detail                           |                                                        |
| `ColorDot`                                  | cart                                     |                                                        |
| `CartItemRow`                               | cart                                     |                                                        |
| `OrderSummary`                              | cart, checkout                           | totals card                                            |
| `OrdersTable`, `OrderCards`                 | orders                                   | table from `sm`, cards below                           |
| `Pagination`                                | products, orders                         |                                                        |
| `Skeleton`                                  | pending states                           | shimmer, no spinners                                   |
| `ErrorView`                                 | error boundaries                         | built on `EmptyState`                                  |

## 9. Pages

### 9.1 Header (Main layout)

- The top bar is charcoal with gold buttons. The logo is the name **ComfyStore** and leads home.
- Top bar when logged in: `Hello, <username>` and **Logout**.
- Top bar when logged out: links **Login** and **Register**, styled like
  the Logout button.
- **Logout** shows a toast and goes to the home page. The focus moves to the **Login** link of the
  top bar, which takes the place of the button.
- Navigation: Home, About, Products, Cart, Checkout, Orders. **Checkout and Orders are shown
  only to logged-in users.** The active item has an indicator.
- Cart icon with the badge, shown also for 0.
- Below `lg`: hamburger menu. It closes as soon as one of its links is tapped, without waiting
  for the next page to load, and after any other navigation. `Escape` closes it while the focus is
  in the navigation bar or the menu. After a tapped link and after `Escape` the focus returns to
  the menu button.

### 9.2 Home

- A rack on a quiet sand ground with the heading "Find a piece for your room", the line "Browse by department or
  start with the featured pieces." and the departments.
- One bay per category listed by `meta` (without `all`): a photo, the name and the number of
  products, leading to `/products/<name>`. Bays stand side by side from `md` and are low
  rows below it. All of them are visible without scrolling on a desktop.
- The photo is of the first product of the department that is not featured, or of the first one if
  all are. It only decorates (`alt=""`): the name and the count are the link text.
- Each bay asks for its department with the same query as the product list, so the list opens from
  the cache. The names show at once; photos and counts follow without moving the layout. An empty
  department shows `0 product` and no photo. If the request fails, the bay keeps its name and link.
- **Featured**: all featured products in a 1/2/4 column grid of cards. Hidden when there are none.
- There is no carousel and no **Add to bag** on this page.

### 9.3 About

Static content: a heading and a paragraph of placeholder text.

### 9.4 Products

- Filters: search, company, category, sort, price (0–1000, live value label, `Max: $1,000.00`),
  free shipping, **Search**, **Reset**. Company and category options come from `meta`.
- Filters are applied on **Search**, not on every change, and are kept in the URL: the category in
  the path, `/products/<category>` (`/products` for all), the rest as
  `?search=&company=&order=&price=&shipping=on&page=`. `price` is in cents. Defaults: `all`, `a-z`,
  `100000`, no shipping, page 1. The form reflects the URL after reload and back/forward.
- A `category` parameter, which the filter form sends and old links have, is moved into the path by
  a redirect that keeps the other parameters. `/products/all` redirects to `/products`.
- The category is the name from `meta`, with the same capitals; any other one is a 404 "Page not
  found". Other invalid URL values fall back to defaults, also a company that `meta` does not list,
  and a page above the page count (page 1). The price is in whole dollars; cents in the address are
  rounded down.
- **Reset** goes to `/products` with no parameters.
- Count line: `21 products`; `product` for 0 and 1.
- Layout toggle: grid or list, stored per user, not part of the URL.
- Pagination keeps the category and the filters. A new search returns to page 1.
- No results: "No products found" empty state with **Reset filters**.

### 9.5 Product detail

- Breadcrumb Home / Products, image, title, company, price, description.
- Color picker from `attributes.colors`. The address names the selected color:
  `/products/:productId/:colorId`, where `colorId` is its position from 1. Without it, or with
  any other value, the first color is selected and the address stays.
- Clicking a color puts its number into the address. It replaces the history entry, keeps the
  scroll position and the chosen amount, and loads nothing.
- Amount 1–10, **Add to bag**.
- Adding stays on the page and shows a toast (Q3).

### 9.6 Cart

- Lines with image, title, company, color, amount select, **Remove**, line total.
- The image links to the product page with the color of the line selected
  (`/products/:productId/:colorId`). A line stored without `colorId` links to the product without
  it; adding the same product and color again fills it in.
- After **Remove** the focus moves to **Remove** of the next line (of the previous one after the
  last line), or to **Browse Products** when the cart becomes empty.
- Totals card and **PROCEED TO CHECKOUT**. Logged-out users go through `requireAuth`.
- Empty: "Your Cart Is Empty" with **Browse Products**.
- The cart works without logging in.

### 9.7 Checkout (protected)

- Form: **First Name**, **Address**, both required (trimmed). Totals card.
- Submit `POST /orders`:

```json
{
  "data": {
    "name": "...",
    "address": "...",
    "chargeTotal": 82477,
    "orderTotal": "$824.77",
    "cartItems": [],
    "numItemsInCart": 21
  }
}
```

- `chargeTotal` is in cents, `orderTotal` is the formatted string.
- Success: clear the cart, invalidate orders, toast, redirect to `/orders`.
- Failure: keep the cart and the form values, show an error toast. Without a response (network
  or timeout) the order may exist, so the toast asks to check the orders before trying again.
- Submitting again while the order is on its way sends nothing new.
- Empty cart: the checkout empty state with **Browse Products**.

### 9.8 Orders (protected)

- "Your Orders", `Total Orders: N` (from `meta.pagination.total`).
- Columns: Name, Address, Products (`numItemsInCart`), Cost (`orderTotal`), Date.
- Date format `hh:mm a - MMM Do, YYYY`, local time.
- Striped rows in the table, cards below `sm`.
- The table has no horizontal scrollbar: names, addresses and the date
  (after the time) wrap, and below `md` the cells are narrower. Product count and cost stay on one
  line. Only a word longer than 20 characters is cut.
- No vertical scrollbar appears on the table while its rows animate in.
- Newest first. This is the order of the API, which ignores a `sort` parameter.
- `?page=N` pagination. A page past the last one shows the first.
- No orders: `EmptyState` with **Browse Products**.

### 9.9 Login and register

- Login: email, password, **Login**, **Guest User**, link to register.
- Register: username, email, password, **Register**, link to login.
- Both pages end with a **Back home** link under the form, because they have no header.
- Validation: all required, valid email, username at least 3 characters, password at least 6.
  Field errors appear under the inputs; API errors appear as a toast.
- Pressing Enter submits the form.
- Login success: store the session, redirect to `redirectTo` or `/`.
- Register success: toast and redirect to `/login`.
- **Guest User** logs in with `GUEST_ACCOUNT` from `src/config.ts`, a test account created for
  this project (Q2). Anyone who has the code, or opens the published site, can log in to it and see
  its orders. The user confirmed that it stays public after publication.

### 9.10 Pagination rules

- Hidden when there is one page or none.
- Centered below `sm` (640px), at the right edge from `sm`.
- Up to 3 pages: show all (`Prev 1 2 3 Next`).
- More: first, current and last, with `...` for gaps (`Prev 1 ... 3 ... 140 Next`).
- **Prev** on the first page and **Next** on the last do nothing and are marked disabled for
  assistive technology and look disabled: faded text (50%), no hover background and a
  `not-allowed` cursor. They stay links, so the keyboard focus can still reach them.
- After changing the page the focus moves to the start of the results (the product count or
  `Total Orders`).

## 10. Errors and loading

Error views are built from the empty-state composition (icon circle, heading, text, button) and
support both themes.

| Case                          | View                      | Action offered  |
| ----------------------------- | ------------------------- | --------------- |
| Unknown URL                   | 404 "Page not found"      | Back home       |
| Unknown product id (a number) | 404 "Product not found"   | Browse Products |
| Unknown category              | 404 "Page not found"      | Back home       |
| API 5xx                       | "Something went wrong"    | Try again       |
| Network error or timeout      | "Cannot reach the server" | Try again       |
| Unexpected render error       | generic error             | Back home       |

- No stack traces or raw API payloads on screen.
- `public/404.html` is a separate static "Page not found" page without JavaScript, copied to `dist/`
  by the build. A host serves it for an address without a file when it has no rewrite to
  `index.html`; with the rewrite of `render.yaml` it is not reached.
- First load: `HydrateFallback` with skeletons. Navigation: skeletons or a thin progress bar,
  without layout jumps.

## 11. Notifications

| Event                           | Toast                         |
| ------------------------------- | ----------------------------- |
| Login, guest login              | success                       |
| Registration                    | success                       |
| Logout                          | success                       |
| Add to cart                     | success (or info when capped) |
| Amount changed, item removed    | success                       |
| Order placed                    | success                       |
| Redirect from a protected route | info                          |
| Failed action, session expired  | error                         |

Top-right, 2 s, follows the app theme, z-index 500. Searching, resetting filters and paging are
navigation and show no toast. Switching the theme or the products layout shows no toast either,
because the change is visible at once (Q4). Repeated amount changes of one cart line keep a single
notification.

## 12. Accessibility

Labels bound to inputs, `aria-label` on icon-only buttons (in English), visible focus rings,
color swatches as keyboard-operable buttons with a pressed state, meaningful image `alt` texts,
a document title per page (`<Page> · ComfyStore`, product title on detail; error views use their
heading). The focus is not lost when the focused element is disabled during submitting or removed.
Decorative separators are hidden from screen readers.

Text has a contrast of at least 4.5:1 (WCAG AA). The base gray (`surface`) and gold (`secondary`)
are too faint for that as text, so text uses other shades (`--text-surface` and `--text-secondary` in
`src/index.css`): darker ones on the light background. Backgrounds and borders keep the base colors,
as does gold text on the rack. The palette and the contrast of text, of tags, of text on the rack
and of the focus ring are checked by `src/tests/themeContrast.test.ts`. The decorative separators
("/" in the breadcrumb, "..." in pagination) stay faded.

## 13. Testing (TDD)

Red, green, refactor for every behaviour. Only the libraries in `STACK.md`: Vitest and Testing
Library, interactions through `fireEvent`, API mocked at the `src/api` or axios-adapter level.
Tests never call the real API.

| Layer                        | What is tested                                                             |
| ---------------------------- | -------------------------------------------------------------------------- |
| utils                        | price and date formatting, totals, pagination model, URL parameter parsing |
| slices, persistence          | every action, per-user separation, cart merge, corrupted storage           |
| API                          | request parameters, auth header, error normalisation                       |
| loaders, actions, middleware | redirects, validation, cache use, error responses                          |
| components                   | variants, interactions, layout classes                                     |
| integration                  | memory router: login, add to cart, checkout, orders, error pages           |

## 14. Delivery plan

The status of each step is tracked in `PLAN.md`. Verification, plan updates and commits follow
`AGENTS.md`.

1. Foundations: types, utils, API client, store, persistence.
2. Router skeleton, layouts, header, theme, toasts, error pages.
3. UI building blocks.
4. Home and About.
5. Products: filters, grid/list, pagination.
6. Product detail and cart.
7. Register, login, guest, logout, guards.
8. Checkout and orders.
9. Visual, responsiveness and accessibility pass.

## 15. Acceptance criteria

- Every page of section 5.1 works in light and dark at 390, 768 and 1280 px, without horizontal
  scrolling from 320 px, and keeps the choices of section 3.6.
- A new user can register, log in, add products, place an order and see it in Orders.
- Guest login works.
- Checkout and Orders are unreachable and hidden when logged out.
- Session, theme, layout and cart survive a reload; theme and layout are per user.
- Returning to a visited products page within 5 minutes makes no new request.
- Every action in section 11 shows its toast.
- `test:run`, `typecheck`, `lint`, `prettier --check` and `build` pass.

## 16. Open questions

Each has a proposed default, to be confirmed before the first step that depends on it.

| #   | Question                                                                         | Default                                                                                                                          |
| --- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Q1  | Should product and order data also be copied into Redux?                         | **Decided:** no. They live only in React Query; Redux holds user and cart.                                                       |
| Q2  | Which account does **Guest User** use?                                           | **Decided:** the test account created for this project, kept in `src/config.ts`. The header shows its username, not "demo user". |
| Q3  | After **Add to bag**, stay or go to the cart (the mockup link goes to the cart)? | **Decided:** stay and show a toast.                                                                                              |
| Q4  | Should theme and layout switches show a toast?                                   | **Decided:** no.                                                                                                                 |
| Q5  | Keep the light background behind the login/register card in dark mode?           | **Decided:** no. The background is dark, unlike the mockup.                                                                      |
| Q6  | Keep the lorem ipsum on Home and About?                                          | **Changed in the redesign:** Home has its own text. About keeps the lorem ipsum.                                                 |
