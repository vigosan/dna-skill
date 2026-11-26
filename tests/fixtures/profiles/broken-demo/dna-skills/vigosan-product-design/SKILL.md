---
name: vigosan-product-design
description: Visual and motion taste for @vigosan's own products — black and white only, minimal pages, ease-out motion, press feedback. Use only when designing UI for his personal products; never for client or employer work with its own brand.
license: MIT
metadata:
  generator: dna
  dna-version: "0.1-poc"
  dna-profile: https://dna.vicent.io/@vigosan
---

# Product design like @vigosan

## Scope (confirmed)

Apply this only to his own products. For client or employer projects, follow their brand and design system instead.

## Rules

- **Black and white only.** Never use colour for decoration: no indigo, blue or violet buttons, badges or borders. Colour is reserved for status (success, error) when there's no other signal.
- Define semantic tokens once (canvas, ink, paper, muted, border) with light and dark values, and use only the tokens in components.
- **Less is more.** One idea per screen. Cut sections, copy and controls until removing anything would hurt. Hide controls that don't work yet instead of showing them disabled.
- Typography carries the hierarchy: one display face with tight tracking for headings, comfortable body text, monospace only for things that are code or numbers.
- Every interactive element gives instant press feedback (`active:scale-[0.96–0.98]`, ~150 ms ease-out).
- **Motion:** strong ease-out curves (`cubic-bezier(0.23, 1, 0.32, 1)`) for entrances, critically damped springs (no bounce) for anything the user touches, and every animation ships with a reduced-motion variant.
- A product gets one signature interaction that makes it memorable, and it is tied to what the product does. Everything else stays quiet.

## Before done

Check both light and dark themes, a 375 px wide screen, and reduced motion.
