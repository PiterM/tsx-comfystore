# ComfyStore

Online store front end. Runs locally only. Communicate with the user in Polish.

## Sources of truth

1. `.docs/ui/html_mockup/*.html` — the exact look of every page. Wins over `DESIGN.md` on visuals.
2. `STACK.md` — stack, conventions, TDD workflow, Definition of Done.
3. `DESIGN.md` — design system guidance (generic template, partly about real estate).
4. `.docs/api.md` — backend API notes.
5. `PLAN.md` — log of implemented features and decisions.

## Porting the mockups

The mockups use the Tailwind **v3** CDN; this project uses Tailwind **v4**.

- Colors, fonts and `shadow-card` are defined in `src/index.css` under the same names.
- `dark:` applies under `data-theme="dracula"` (the mockups toggle a `.dark` class).
- v4 differences to check while porting: `focus:outline-none` -> `focus:outline-hidden`,
  bare `rounded`/`shadow`/`blur` scales were renamed, default border color is `currentColor`,
  buttons no longer get `cursor: pointer`, `hover:` only applies on hover-capable devices.
- daisyUI also ships component classes; check that none collides with a mockup class.
