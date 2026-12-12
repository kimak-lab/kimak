---
"@kimak/spec": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
"@kimak/ui-vue": minor
"@kimak/ui-svelte": minor
---

Add Badge and Separator, two look-only components, in React, Vue, and Svelte.

- `@kimak/spec`: `badgeSpec`, `badgeAnatomy`, `badgeAttrs()`, and `badgeVariants` (`default`, `secondary`, `outline`, `destructive`). `separatorSpec`, `separatorAnatomy`, `separatorAttrs()`, `separatorOrientations`, and `separatorAriaAttrs()`, which computes the role (`none` while decorative, `separator` otherwise) and `aria-orientation` (only when vertical) once for every framework.
- `@kimak/tailwind`: `badge` recipe in the Button variant colors, with icon sizing, a focus ring, and a hover style only when the badge is a link or a button. `separator` recipe: a 1px line in the border color, full width when horizontal and stretched to full height when vertical.
- `@kimak/ui-*`: `Badge` (`variant`; React `render`, Vue and Svelte `as`) and `Separator` (`orientation`, default `horizontal`; `decorative`, default `true`; React `render`, Vue and Svelte `as`). The React components have no `"use client"` directive and render as Server Components.
