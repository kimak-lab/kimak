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

Add Collapsible in React, Vue, and Svelte.

- `@kimak/spec`: `collapsibleSpec` and `collapsibleAnatomy` (root, trigger, content), and the `collapsibleDataStates` (`open`, `closed`). The content documents its two size variables, `--kimak-collapsible-content-height` and `--kimak-collapsible-content-width`.
- `@kimak/core`: `createCollapsibleMachine`, `connectCollapsible`, `isCollapsibleOpen`, `getCollapsibleIds`, and `trackCollapsibleContent(content, options)`, which writes the natural size of any content element into CSS variables (with your own variable names, so Accordion can reuse it) and keeps it current while the content is mounted.
- `@kimak/headless-react`: compound `Collapsible` parts (`CollapsibleRoot`, `CollapsibleTrigger`, `CollapsibleContent`) and `useCollapsible`. `CollapsibleContent` is a presence part with `forceMount`; content that starts open does not play its opening animation.
- `@kimak/headless-vue`: the same compound parts (`CollapsibleRoot`, `CollapsibleTrigger`, `CollapsibleContent`) and `useCollapsible()`, which returns a getter of the api. The root supports `v-model:open`, and every part takes `as`.
- `@kimak/headless-svelte`: the same compound parts (`CollapsibleRoot` with `bind:open` next to `onOpenChange`, `CollapsibleTrigger`, `CollapsibleContent`) and `useCollapsible()`, which returns a getter of the api. Every part takes `as`.
- `@kimak/tailwind`: collapsible recipe (the content animates its height with `kimak-collapsible-down` and `kimak-collapsible-up`, only without a reduced-motion preference), and the exported `collapsibleKeyframes`, `collapsibleContentLook`, and `collapsibleMotion` helpers that other recipes reuse.
- `@kimak/ui-react`: `Collapsible`, `CollapsibleTrigger`, and `CollapsibleContent`, with the parts as static members of `Collapsible`.
- `@kimak/ui-vue`: `Collapsible`, `CollapsibleTrigger`, and `CollapsibleContent`, with the parts as static members of `Collapsible`.
- `@kimak/ui-svelte`: `Collapsible`, `CollapsibleTrigger`, and `CollapsibleContent`, with the parts as static members of `Collapsible`. Supports `bind:open`.
