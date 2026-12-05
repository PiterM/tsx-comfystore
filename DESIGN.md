---
version: "alpha"
name: "ComfyStore"
description: "A demo furniture store: beige, charcoal and gold, one grotesque, and inventory tags as the signature."
colors:
  primary: "#F5F0E8"
  secondary: "#C9A84C"
  tertiary: "#333333"
  neutral: "#FFFFFF"
  surface: "#8B8680"
  accent: "#1A1A1A"
  rack: "#1A1A1A"
  hero: "#ECE2C9"
  hero-dark: "#3B3B3A"
  text-muted: "#6A6661"
  text-muted-dark: "#AAA6A2"
  text-gold: "#7D682F"
  text-gold-dark: "#C9A84C"
  focus-ring: "#1A1A1A"
  focus-ring-dark: "#C9A84C"
typography:
  display:
    fontFamily: "Archivo, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Archivo, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
  title:
    fontFamily: "Archivo, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
  body:
    fontFamily: "Archivo, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Archivo, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  label:
    fontFamily: "Archivo, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    letterSpacing: "0.05em"
rounded:
  sm: "4px"
  lg: "8px"
  full: "9999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  section: "48px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.neutral}"
    rounded: "{rounded.lg}"
    padding: "12px 24px"
  button-primary-dark:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.accent}"
    rounded: "{rounded.lg}"
    padding: "12px 24px"
  card:
    backgroundColor: "{colors.neutral}"
    rounded: "{rounded.lg}"
  card-dark:
    backgroundColor: "{colors.accent}"
    rounded: "{rounded.lg}"
  tag-active:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.accent}"
    rounded: "{rounded.sm}"
  menu-item:
    rounded: "{rounded.sm}"
    padding: "6px 12px"
  input:
    backgroundColor: "{colors.neutral}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
---

# Design System: ComfyStore

## Overview

ComfyStore is a demo furniture store; nothing is sold. Its voice is calm and factual
(`PRODUCT.md`). `SPEC.md` decides behaviour; this file describes the look as built and guides new
elements that have no model in the application.

The header and the home page follow the **Open Storage** direction: a furniture store as a museum
storage, with department bays on a rack and inventory tags. The other pages (product list and page,
cart, checkout, login, registration, orders, About) keep the simpler layout of version 1 and share
only the colors, the font and the header.

Principles:

- Finding a product comes first: no animation or decoration that delays it.
- Photos are framed, never covered, by the structure around them.
- Gold is the one accent: prices, the tag mark and, in the dark theme, the primary action and the
  current choice.
- Both a light and a dark theme are first class.

## Colors

The values in use are defined in `src/index.css`. The base colors are the same in both themes; the
theme decides their roles.

### Base

| Name      | Token       | Value   | Light theme                                                  | Dark theme                       |
| --------- | ----------- | ------- | ------------------------------------------------------------ | -------------------------------- |
| Beige     | `primary`   | #F5F0E8 | page and navigation background                               | text                             |
| Gold      | `secondary` | #C9A84C | tag mark, text selection                                     | the same, and primary buttons    |
| Dark Grey | `tertiary`  | #333333 | text                                                         | page background                  |
| White     | `neutral`   | #FFFFFF | cards, form fields, department bays, text on primary buttons | not used for large areas or text |
| Warm Grey | `surface`   | #8B8680 | borders and tints, never text                                | the same                         |
| Charcoal  | `accent`    | #1A1A1A | primary buttons, text on gold                                | cards, navigation                |

### Fields

| Name | Token  | Light   | Dark    | Where                        |
| ---- | ------ | ------- | ------- | ---------------------------- |
| Rack | `rack` | #1A1A1A | #1A1A1A | top bar                      |
| Hero | `hero` | #ECE2C9 | #3B3B3A | ground of the home page hero |

The hero ground is quiet: sand in the light theme; in the dark one the grey of the striped rows of
the orders table.

### Text and focus

Warm grey and gold are too faint as text, so text has its own shades, with a contrast of at least
4.5:1.

| Use                                         | Light   | Dark    |
| ------------------------------------------- | ------- | ------- |
| Muted text (`text-surface`)                 | #6A6661 | #AAA6A2 |
| Gold text: prices, links (`text-secondary`) | #7D682F | #C9A84C |
| Keyboard focus ring                         | #1A1A1A | #C9A84C |

On the top bar, gold text and the focus ring are #C9A84C in both themes. Form errors use Tailwind's
`red-700`, and `red-300` in the dark theme. `src/tests/themeContrast.test.ts` holds the palette and
the contrast.

## Typography

One family, **Archivo** (Google Fonts), for headings (`font-display`) and text (`font-sans`), with
tabular figures everywhere, so prices and counts line up.

| Role     | Size                         | Weight  | Used for                                    |
| -------- | ---------------------------- | ------- | ------------------------------------------- |
| Display  | 1.875rem, 3rem from `sm`     | 800     | home page heading, tight tracking, balanced |
| Page     | 2.25rem                      | 700     | product name; About (3rem from `sm`)        |
| Headline | 1.5rem                       | 700     | section and page titles                     |
| Title    | 1.125rem                     | 700     | department names                            |
| Body     | 1rem                         | 400     | text; relaxed leading in descriptions       |
| Small    | 0.875rem                     | 400-700 | navigation, companies, secondary facts      |
| Label    | 0.75rem, uppercase, tracked  | 500     | field labels, table headers, breadcrumb     |

## Layout

- **Container:** 80rem (1280px), centered, side padding 16px and 24px from `sm`.
- **Breakpoints:** `sm` 640px, `md` 768px, `lg` 1024px. No horizontal scrolling from 320px.
- **Header:** a thin top bar, then a 64px navigation row. Below `lg` the pages move into a menu.
- **Home:** the hero holds the heading and one bay per department: low rows below `md`, equal
  columns from `md`, all visible without scrolling on a desktop. **Featured** follows in 1, 2 and 4
  columns.
- **Products:** a filter card (1, 2, 4 columns), then results in a 1, 2, 3 column grid or a list.
- **Product page:** photo and facts in one column, two from `lg`.
- **Cart and checkout:** content takes two of three columns from `lg`, totals the third.
- **Orders:** a table from `sm`, cards below it.
- There is no footer.

## Elevation & Depth

The interface is flat; depth separates things that can be opened or sit apart.

- **Cards:** `shadow-card` (`0 2px 12px rgba(0, 0, 0, 0.06)`) with a 1px faint border.
- **Hover:** product cards and rows and the primary button gain `shadow-lg`.
- **Bands:** the top bar and the hero are told apart by their ground, not by shadow. Navigation
  has a 1px bottom border.
- **Order on top:** the loading bar and the toasts (`z-index` 500, top right, 2 s). There are no
  modals.

Motion is short and quiet:

- Lists fade in together over 200ms, without a stagger.
- Color and shadow changes take about 200ms; a pressed button moves down 1px.
- Loading uses a shimmer, and a thin gold bar on navigation that appears after 150ms.
- `prefers-reduced-motion` turns off the fade, the shimmer and the sliding bar.

## Shapes

- **4px** (`rounded-sm`): department bays, menu items, the logo, top bar buttons and header icons.
- **8px** (`rounded-lg`): cards, buttons, form fields, product photos.
- **Round:** color swatches and color dots, the cart badge, the icon circle of empty states.
- **Tag hole:** a small round hole in the top right corner makes a label read as an inventory tag.

## Components

### Buttons

- **Primary:** charcoal with white text; gold with charcoal text in the dark theme. Hover brightens
  and lifts it. Used for the main action.
- **Outline:** 1.5px muted border, text in the theme's ink; hover adds a faint tint.
- **Link:** gold text, underlined on hover.

### Tag (signature)

The label under a photo on product cards and department bays: name, facts, and the tag hole. Hover
and keyboard focus of the whole link turn the label solid gold with charcoal text; the photo stays
untouched. The logo, the top bar buttons and the header icons use the same gold mark.

- **Product card:** photo, then name, company, price in gold text and a dot per color (screen
  readers hear the number of colors).
- **Department bay:** photo, department name and number of products.

### Header and navigation

- Charcoal top bar with gold-bordered **Login**, **Register** or **Logout**.
- The store name as the logo, the pages, the theme button and the cart with its badge (charcoal;
  gold with a charcoal ring in the dark theme).
- **Menu items** are quieter than the tag mark: the current page has a 25% gold tint and is bold;
  hover and keyboard focus have a 15% tint with a 1px outline in the gold text shade.

### Inputs

Label above the field in the label style. White fields in the light theme (selects slightly grey),
charcoal in the dark one, 1px muted border. Focus is a 2px ring with an offset, charcoal or gold.
Errors appear under the field. Slider and checkbox are charcoal, gold in the dark theme.

### Cards, lists and tables

White (dark: charcoal), 8px corners, `shadow-card`. List rows are cards with the photo on the left.
The orders table has striped rows and no horizontal scrollbar.

### Pagination and layout toggle

The current page and the chosen layout are filled: charcoal, gold in the dark theme. On hover other
page numbers get a faint tint, and the other layout icon takes the color of the text.

### Color swatches

Round buttons of 28px. A ring marks the choice; keyboard focus has its own dashed outline, so it
does not look like a second choice.

### States

- **Empty and error views:** an icon in a tinted circle, a heading, a sentence and one action.
- **Loading:** shimmering rectangles that stand in for the content; no spinners.
- **Focus:** always visible, and never lost when an element is disabled or removed.

## Do's and Don'ts

Do:

- Follow the Tailwind classes already used on the page you are working on.
- Take colors from the tokens; use `text-surface` and `text-secondary` for gray and gold text.
- Check both themes at 390, 768 and 1280px, and keep text contrast at least 4.5:1.
- Draw icons as components in `src/components/icons/`; `react-icons` is only for error views.
- Take product images from the API.
- Write English UI texts in a calm, factual tone.

Don't:

- Restyle with daisyUI components, or name own classes like its ones (`skeleton`, `progress`).
- Put a tag, a label or decoration over a photo.
- Add animation that delays browsing.
- Invent testimonials, ratings, delivery terms, company history or other proof.
- Add fonts or libraries without approval.

<!-- Palette origin: https://designmd.app/library/real-estate-imobiliaria-digital -->
