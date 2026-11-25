# ComfyStore

Online store front end. Runs locally only. Communicate with the user in Polish.

Working rules, document precedence and commands are in `AGENTS.md`:

@AGENTS.md

## Porting the mockups

The mockups use the Tailwind **v3** CDN; this project uses Tailwind **v4**.

- Colors, fonts and `shadow-card` are defined in `src/index.css` under the same names.
- `dark:` applies under `data-theme="dracula"` (the mockups toggle a `.dark` class).
- v4 differences to check while porting: `focus:outline-none` -> `focus:outline-hidden`,
  bare `rounded`/`shadow`/`blur` scales were renamed, default border color is `currentColor`,
  buttons no longer get `cursor: pointer`, `hover:` only applies on hover-capable devices.
- daisyUI also ships component classes; check that none collides with a mockup class.
