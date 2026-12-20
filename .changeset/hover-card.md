---
"@kimak/spec": minor
"@kimak/core": minor
"@kimak/headless-react": minor
"@kimak/headless-vue": minor
"@kimak/headless-svelte": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
"@kimak/ui-vue": minor
"@kimak/ui-svelte": minor
---

Add Hover Card, a card that previews what is behind a link when a sighted user hovers or focuses it. It is supplementary: it is not announced, and everything in it must also be reachable by following the link.

- `@kimak/spec`: `hoverCardSpec` and `hoverCardAnatomy` (trigger, positioner, content, arrow). The trigger is a link with no ARIA, the content has no role, and both carry `data-state`. The positioner documents the arrow variables.
- `@kimak/core`: `createHoverCardMachine`, `connectHoverCard`, `trackHoverCard`, and `getHoverCardHover` (the hover controller of a service: open and close delays, keyboard focus after the delay, touch, the safe area between trigger and content, focus inside the content). The timers, the safe area, the pointer press, the positioning, the scroll rule, and the dismissable layer that Tooltip and Hover Card share now live in one internal module; Tooltip behaves as before.
- `@kimak/headless-react`: compound `HoverCard` parts (`HoverCardRoot`, `HoverCardTrigger`, `HoverCardPortal`, `HoverCardPositioner`, `HoverCardContent`, `HoverCardArrow`) and `useHoverCard`.
- `@kimak/headless-vue`: the same compound `HoverCard` parts and `useHoverCard`. `HoverCardRoot` supports `v-model:open`, and the parts compose onto another tag through `as`.
- `@kimak/tailwind`: hover card recipe with the popover surface at about 16rem wide, a bordered rotated-square arrow, and a short fade and scale. The popover recipe module now exports `popoverSurfaceLook`, `popoverHiddenOffset`, and `popoverHiddenFrame`, which the hover card shares; the popover CSS is unchanged.
- `@kimak/ui-react`: `HoverCard`, `HoverCardTrigger`, and `HoverCardContent`, which bundles the portal, the positioner, and the content, with an arrow only when `showArrow` is set.
- `@kimak/ui-vue`: `HoverCard`, `HoverCardTrigger`, and `HoverCardContent`, with the same bundle and `showArrow` option as React, and `v-model:open` on the root.
- `@kimak/headless-svelte`: the same compound `HoverCard` parts and `useHoverCard`. `HoverCardRoot` renders no element and supports `bind:open`, and the parts compose onto another tag through `as`.
- `@kimak/ui-svelte`: `HoverCard`, `HoverCardTrigger`, and `HoverCardContent`, with the same bundle and `showArrow` option as React, and `bind:open` on the root.
