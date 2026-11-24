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
| `--fp-stroke` | `#FAFAFA` @ 50% | `#09090B` @ 45% | Fingerprint rings |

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
- CSS only (`transform`/`opacity`/`scale`/`rotate`), no animation library.
- Fingerprint: rings unfold from the core (28 ms stagger, 900 ms ease-out), the whole mark drifts (one 180 s rotation, so rings never cross), and inner rings twist toward the pointer.
- Hero text enters on load; sections reveal once when scrolled into view (`data-reveal` / `data-reveal-item`).
- Anything offscreen is paused. Reduced motion keeps opacity fades only.
- Social cards default to dark (brand). `?theme=light` exists for README embeds.
- Respect `prefers-reduced-motion` in both themes.
