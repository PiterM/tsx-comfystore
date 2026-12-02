# ComfyStore

Online store front end. Runs locally; publishing as a static site on Render is prepared
(`render.yaml`). Communicate with the user in Polish.

Working rules, document precedence and commands are in `AGENTS.md`:

@AGENTS.md

## Styling notes

The project uses Tailwind **v4**. The HTML mockups in `.docs/ui/html_mockup/` no longer matter.

- Colors, fonts and `shadow-card` are defined in `src/index.css`.
- `dark:` applies under `data-theme="dracula"`.
- v4 differences from v3: `focus:outline-none` -> `focus:outline-hidden`, bare
  `rounded`/`shadow`/`blur` scales were renamed, default border color is `currentColor`,
  buttons no longer get `cursor: pointer`, `hover:` only applies on hover-capable devices.
- daisyUI also ships component classes; check that no own class name collides with one.
