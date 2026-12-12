---
"@kimak/spec": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
"@kimak/ui-vue": minor
"@kimak/ui-svelte": minor
---

Add Card, Alert, Skeleton, and Kbd, four look-only components, in React, Vue, and Svelte.

- `@kimak/spec`: `cardSpec`, `cardAnatomy` (`root`, `header`, `title`, `description`, `action`, `content`, `footer`), `cardSizes` (`sm`, `md`), and the attrs helpers `cardAttrs()`, `cardHeaderAttrs()`, `cardTitleAttrs()`, `cardDescriptionAttrs()`, `cardActionAttrs()`, `cardContentAttrs()`, `cardFooterAttrs()`. `alertSpec`, `alertAnatomy` (`root`, `icon`, `title`, `description`), `alertVariants` (`default`, `destructive`), `alertRoles` (`alert`, `status`), and `alertAttrs()`, `alertIconAttrs()`, `alertTitleAttrs()`, `alertDescriptionAttrs()`. `skeletonSpec`, `skeletonAnatomy`, `skeletonAttrs()`. `kbdSpec`, `kbdAnatomy` (`root`, `group`), `kbdAttrs()`, `kbdGroupAttrs()`.
- `@kimak/tailwind`: `card` recipe (card surface, shared `--kimak-card-spacing`, header grid with an end column for the action, compact `sm` size); `alert` recipe (callout with an icon column when an icon is present, destructive variant); `skeleton` recipe (a block tinted with the text color, `kimak-skeleton-pulse` only under `prefers-reduced-motion: no-preference`); `kbd` recipe (bordered muted keycap in the surrounding font, and a group).
- `@kimak/ui-*`: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` (`size` on `Card`; the title is a `div` by default, pick a heading level through composition). `Alert` (`variant`; `role` limited to `"status"` or `"alert"`, unset by default so a static callout is not announced), `AlertIcon` (`aria-hidden`), `AlertTitle`, `AlertDescription`. `Skeleton` (`aria-hidden`). `Kbd` and `KbdGroup` (both `<kbd>`). Every part takes React `render` or Vue and Svelte `as`. The React components have no `"use client"` directive and render as Server Components.
