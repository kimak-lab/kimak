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

Add Tooltip, a short text label that describes its trigger, in React, Vue, and Svelte.

- `@kimak/spec`: `tooltipSpec` and `tooltipAnatomy` (trigger, positioner, content, arrow). The content has `data-state` `open` or `closed`, and `data-instant` while an opening skipped the open delay, and the positioner documents the arrow variables.
- `@kimak/core`: `createTooltipMachine`, `connectTooltip`, `trackTooltip`, `getTooltipHover` (the hover controller of a service: open and close delays, keyboard focus, touch, the safe area between trigger and content), and `createTooltipGroup` (the delay group and the one-open-at-a-time rule of a provider).
- `@kimak/headless-react`: compound `Tooltip` parts (`TooltipProvider`, `TooltipRoot`, `TooltipTrigger`, `TooltipPortal`, `TooltipPositioner`, `TooltipContent`, `TooltipArrow`) and `useTooltip`.
- `@kimak/tailwind`: tooltip recipe with a small inverted label, a rotated-square arrow placed with the arrow variables, and a short fade and scale that an instant opening (`data-instant`) skips.
- `@kimak/ui-react`: `Tooltip`, `TooltipProvider`, `TooltipTrigger`, and `TooltipContent`, which bundles the portal, the positioner, the content, and the arrow (`showArrow`, `container`).
- `@kimak/headless-vue`: compound `Tooltip` parts (`TooltipProvider`, `TooltipRoot` with `v-model:open` next to `onOpenChange`, `TooltipTrigger`, `TooltipPortal`, `TooltipPositioner`, `TooltipContent`, `TooltipArrow`) and `useTooltip()` (returns a getter).
- `@kimak/ui-vue`: `Tooltip`, `TooltipProvider`, `TooltipTrigger`, and `TooltipContent`, which bundles the portal, the positioner, the content, and the arrow (`showArrow`, `container`).
- `@kimak/headless-svelte`: compound `Tooltip` parts (`TooltipProvider`, `TooltipRoot` with `bind:open` next to `onOpenChange`, `TooltipTrigger`, `TooltipPortal`, `TooltipPositioner`, `TooltipContent`, `TooltipArrow`) and `useTooltip()` (returns a getter). The machine's subscribers now run untracked, so a subscriber that reads the snapshot cannot subscribe the effect that sent the event.
- `@kimak/ui-svelte`: `Tooltip` with `bind:open`, `TooltipProvider`, `TooltipTrigger`, and `TooltipContent`, which bundles the portal, the positioner, the content, and the arrow (`showArrow`, `container`).
