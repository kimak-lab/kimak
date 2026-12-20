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

Add Sheet, a panel that slides in from an edge of the screen, in React, Vue, and Svelte.

- `@kimak/spec`: `sheetSpec` and `sheetAnatomy` (the dialog's parts: trigger, overlay, content, header, title, description, footer, close), the `side` look (`sheetSides`, `sheetLook`, `sheetContentAttrs({ side })`, written as `data-side`, `right` by default). The sides are physical: `right` stays on the right in right-to-left text.
- `@kimak/core`: `sheetVariant` (the dialog's role and defaults under the `sheet` scope), `createSheetMachine` (the dialog machine), `connectSheet`, `getSheetIds`, and `trackSheet`.
- `@kimak/headless-react`: compound `Sheet` parts (`SheetRoot`, `SheetTrigger`, `SheetPortal`, `SheetOverlay`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetFooter`, `SheetClose`) and `useSheet`. The parts are the Dialog parts under another variant.
- `@kimak/headless-vue`: the same compound `Sheet` parts and `useSheet` (a getter, as `useDialog`), with `v-model:open`.
- `@kimak/headless-svelte`: the same compound `Sheet` parts and `useSheet` (a getter, as `useDialog`), with `bind:open`.
- `@kimak/tailwind`: sheet recipe with a panel fixed to one edge by `data-side`, a dimmed overlay, header and footer layout, a corner close button drawn in CSS while it is empty, and a slide in from the edge and out to it.
- `@kimak/ui-react`: `Sheet` sugar where `SheetContent` bundles the portal, the overlay, the content, and a close button (`side`, `showCloseButton`, `closeLabel`).
- `@kimak/ui-vue`: `Sheet` sugar with the same `SheetContent` (`side`, `showCloseButton`, `closeLabel`).
- `@kimak/ui-svelte`: `Sheet` sugar (`bind:open`) with the same `SheetContent` (`side`, `showCloseButton`, `closeLabel`).
