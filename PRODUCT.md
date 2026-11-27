# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary audience is the person building the project: ComfyStore is a learning project, and
outside audiences are not a design target. The interface is built around the journey of a furniture
shopper (browse, filter, pick a color, fill the cart, order, review orders), but there are no real
customers and nothing is sold.

## Product Purpose

An online furniture store front end for learning to build a complete web application. No measure of
success beyond learning has been set.

## Operating Context

- Runs locally. Publication on Vercel is being prepared, while `SPEC.md` and `AGENTS.md` still say
  that the project runs locally only.
- Products, product images and orders come from a public third-party API on free hosting, so the
  first response can be very slow.
- **Guest User** signs in to a shared public test account, so no real personal data belongs there.

## Capabilities and Constraints

- In scope: home, about, catalogue with filters, product detail with a color choice, cart,
  registration, login (also as a guest), checkout, order history, light and dark theme, grid and
  list layout, error pages, toast notifications.
- Out of scope: payments, order editing or cancelling, profile editing, password reset, admin,
  internationalisation, SSR, SEO, end-to-end tests.
- UI texts are English. Prices are in US dollars.
- `SPEC.md` decides behaviour and `AGENTS.md` how we work. New dependencies need approval.
- Open: what the shared guest account may do on a published site.

## Brand Commitments

- Name: ComfyStore.
- A clearly fictional demonstration store for cozy home furniture.
- Calm, factual tone of voice.
- A redesign is allowed. The name and the functions stay; the current look is only a point of
  reference. A change of look updates `SPEC.md` in the same change.

## Evidence on Hand

- Product titles, companies, descriptions, prices, colors and images come from the API: 21 products
  with 5 colors each when last checked (November 2026).
- The text on Home and About is lorem ipsum, kept by an earlier decision (`SPEC.md`, Q6). Replacing
  it needs that decision to be changed.
- There are no testimonials, reviews, ratings, company history, delivery terms, contact details or
  own photography. Future work must not invent them.

## Product Principles

1. Learning comes first: prefer solutions that are clear and can be explained.
2. Never let the store pass for a real business: no invented proof and no promises it cannot keep.
3. Functions outlive the look: a redesign keeps everything a shopper can do.
4. Say things calmly and factually.

## Accessibility & Inclusion

The requirements of `SPEC.md` section 12 apply to any design: text contrast of at least 4.5:1,
visible keyboard focus that is never lost, labelled inputs and icon buttons, keyboard-operable color
swatches, a title per page. Both themes work, motion respects `prefers-reduced-motion`, and no page
scrolls horizontally from 320 px up.
