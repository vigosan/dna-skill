# Themes: dark and light

Monochrome by product decision (2026-11-24): black and white only, overriding the violet accent in the design kit mockups. Dark is the default; light is its inverse on the same zinc scale. Green and red remain only as functional status colors.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#09090B` | `#FFFFFF` | Page background |
| `--surface` | `#18181B` | `#F4F4F5` | Cards, inputs, code panes |
| `--border` | `#27272A` | `#E4E4E7` | Hairlines, card borders |
| `--text` | `#FAFAFA` | `#09090B` | Primary text |
| `--muted` | `#A1A1AA` | `#52525B` | Secondary text |
| `--accent` | `#FAFAFA` | `#09090B` | Primary buttons, logo, active states |
| `--accent-fg` | `#09090B` | `#FFFFFF` | Text on accent buttons |
| `--success` | `#86EFAC` | `#15803D` | Completed stages, “connected” |
| `--danger` | `#F87171` | `#DC2626` | Validation and error messages |

Contrast checks (WCAG 2.x, normal text needs ≥ 4.5:1):

| Pair | Dark | Light |
|---|---|---|
| text / bg | 19.1:1 | 19.9:1 |
| muted / bg | 7.8:1 | 7.7:1 |
| accent / bg | 19.1:1 | 19.9:1 |
| accent-fg / accent (button) | 19.1:1 | 19.9:1 |
| success / bg | 14.2:1 | 5.0:1 |
| danger / bg | 7.2:1 | 4.8:1 |
| muted / surface | 6.9:1 | 7.0:1 |

Muted `#A1A1AA` on white is 2.6:1 and fails, which is why light mode uses `#52525B`. Without a color accent, hierarchy comes from weight, size and the text/muted contrast; links are underlined.

Rules:
- Components use semantic tokens only; no hex values in components.
- The fingerprint, the logo and the accent change with the theme; layout and hierarchy don't.

## Motion

- Tokens: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`.
- No animation library. Hero text enters with a short CSS stagger; theme changes fade colours over 200 ms.
- Monospace only for things that are code: the command line, the username input, the base letters.
- The signature visual is a DNA double helix drawn as particles on a canvas: strands are dots, rungs are base pairs (A–T, G–C) in mono, and opacity encodes depth.
- On load the particles assemble from a scatter, then the helix turns slowly. The cursor (or a finger dragged across it) brushes particles along its motion, in proportion to its speed; a resting cursor does nothing. Particles drift home on a critically damped spring (response 1.6 s, no overshoot). A fast swipe (≥ 1400 px/s) breaks it: hit particles get a stronger push, stay loose for 0.6 s, then zip back from the bottom-left end to the top-right over 2.2 s on a slightly bouncy spring (response 1 s, damping 0.8). On a profile, the base pairs spell that person's DNA.
- Reduced motion: a single still frame, no scatter, text fades only.

## Layout

Minimal by product decision (2026-11-25): one screen with the hero (headline, one-line form, helix), three one-line steps and a one-line footer. No marketing sections. Add content only when it earns its place.
