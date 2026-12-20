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

Add Accordion in React, Vue, and Svelte.

- `@kimak/spec`: `accordionSpec` and `accordionAnatomy` (root, item, header, trigger, content, body), and the `accordionDataStates` (`open`, `closed`). The value is always a `string[]`, with a `multiple` flag. The content documents its two size variables, `--kimak-accordion-content-height` and `--kimak-accordion-content-width`.
- `@kimak/core`: `createAccordionMachine`, `connectAccordion`, `getAccordionNextValue`, `getAccordionValue`, the slice selector `selectAccordionItemState`, and `getAccordionIds`, `getAccordionTriggerId`, `getAccordionContentId`. Every trigger is a tab stop (no roving tabindex); the arrow keys, Home, and End move focus between the enabled triggers of the same accordion. ARIA references exist only while the other part is rendered. The content size reuses `trackCollapsibleContent` with `accordionContentVars`.
- `@kimak/headless-react`: compound `Accordion` parts (`AccordionRoot`, `AccordionItem`, `AccordionHeader`, `AccordionTrigger`, `AccordionContent`, `AccordionBody`) and `useAccordion`. The parts of an item subscribe to their own item's slice, so toggling one item re-renders only the items whose state changed; `AccordionContent` is a presence part with `forceMount`, and content that starts open does not play its opening animation.
- `@kimak/headless-vue`: the same compound parts (`AccordionRoot`, `AccordionItem`, `AccordionHeader`, `AccordionTrigger`, `AccordionContent`, `AccordionBody`) and `useAccordion()`, which returns a getter of the api. The root supports `v-model:value` next to `onValueChange`, and every part takes `as`. Like in React, the root does not re-render on a toggle and each part of an item renders from its own item's slice.
- `@kimak/headless-svelte`: the same compound parts (`AccordionRoot`, `AccordionItem`, `AccordionHeader`, `AccordionTrigger`, `AccordionContent`, `AccordionBody`) and `useAccordion()`, which returns a getter of the api. The root supports `bind:value` next to `onValueChange`, and every part takes `as`. Like in React, the root does not derive its props on a toggle and each part of an item derives them from its own item's slice.
- `@kimak/tailwind`: accordion recipe (item borders, a trigger row with a CSS chevron that turns while open, and the Collapsible height motion under the accordion's own variable, only without a reduced-motion preference).
- `@kimak/ui-react`: `Accordion`, `AccordionItem`, `AccordionTrigger` (header and trigger, with `headerProps`), and `AccordionContent` (content and body, with `bodyProps`), with the parts as static members of `Accordion`.
- `@kimak/ui-vue`: `Accordion` (with the parts as static members and `v-model:value`), `AccordionItem`, `AccordionTrigger` (header and trigger, with `headerProps`), and `AccordionContent` (content and body, with `bodyProps`).
- `@kimak/ui-svelte`: `Accordion` (with the parts as static members and `bind:value`), `AccordionItem`, `AccordionTrigger` (header and trigger, with `headerProps`), and `AccordionContent` (content and body, with `bodyProps`).
