# Themes: dark and light

Dark is the brand default and matches the mockups. Light is derived from the same zinc/violet scale, with darker accent and muted tones where the dark values fail contrast on white.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#09090B` | `#FFFFFF` | Page background |
| `--surface` | `#18181B` | `#F4F4F5` | Cards, inputs, code panes |
| `--border` | `#27272A` | `#E4E4E7` | Hairlines, card borders |
| `--text` | `#FAFAFA` | `#09090B` | Primary text |
| `--muted` | `#A1A1AA` | `#52525B` | Secondary text |
| `--accent` | `#A78BFA` | `#7C3AED` | Links, labels, active stage, logo |
| `--accent-fg` | `#09090B` | `#FFFFFF` | Text on accent buttons |
| `--success` | `#86EFAC` | `#15803D` | Completed stages, “connected” |
| `--danger` | `#F87171` | `#DC2626` | Validation and error messages |
| `--fp-stroke` | `#A78BFA` @ 70% | `#7C3AED` @ 55% | Fingerprint rings |

Contrast checks (WCAG 2.x, normal text needs ≥ 4.5:1):

| Pair | Dark | Light |
|---|---|---|
| text / bg | 19.1:1 | 19.9:1 |
| muted / bg | 7.8:1 | 7.7:1 |
| accent / bg | 7.3:1 | 5.7:1 |
| accent-fg / accent (button) | 7.3:1 | 5.7:1 |
| success / bg | 14.2:1 | 5.0:1 |
| danger / bg | 7.2:1 | 4.8:1 |
| muted / surface | 6.9:1 | 7.0:1 |

Why not reuse `#A78BFA` in light mode: on white it is about 2.7:1, which fails for text and buttons. Muted `#A1A1AA` on white is 2.6:1 and fails for the same reason.

Rules:
- Components use semantic tokens only; no hex values in components.
- The fingerprint, the logo and the accent change with the theme; layout and hierarchy don't.
- Social cards default to dark (brand). `?theme=light` exists for README embeds.
- Respect `prefers-reduced-motion` in both themes.
