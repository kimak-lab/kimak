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

Add Alert Dialog, a modal dialog that interrupts the user with a decision, in React, Vue, and Svelte.

- `@kimak/spec`: `alertDialogSpec` and `alertDialogAnatomy` (trigger, overlay, content, header, title, description, footer, action, cancel; there is no root element and no corner close button), `alertDialogContentAttrs()`, `alertDialogActionAttrs()` and `alertDialogCancelAttrs()` (the Button's `variant` and `size`, written as `data-variant` and `data-size`). The props are the dialog's, except that `modal` does not exist and `closeOnInteractOutside` defaults to `false`.
- `@kimak/core`: `alertDialogVariant` (`role="alertdialog"`, always modal, a press outside does not close it, focus starts on `cancel`), `createAlertDialogMachine` (the dialog machine), `connectAlertDialog` (the dialog api plus `getCancelProps` and `getActionProps`), `getAlertDialogIds`, and `trackAlertDialog`.
- `@kimak/headless-react`: compound `AlertDialog` parts (`AlertDialogRoot`, `AlertDialogTrigger`, `AlertDialogPortal`, `AlertDialogOverlay`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogAction`, `AlertDialogCancel`) and `useAlertDialog`. The parts are the Dialog parts under another variant: `DialogRoot` takes a `variant` prop and its parts read it through the new `useDialogVariant()`.
- `@kimak/headless-vue`: the same compound `AlertDialog` parts and `useAlertDialog` (a getter, as `useDialog`), with `v-model:open`. `DialogRoot` takes a `variant` prop and `useDialogVariant()` returns a getter for it. `AlertDialogRoot` declares the machine props of the spec, so there is no `modal`.
- `@kimak/headless-svelte`: the same compound `AlertDialog` parts and `useAlertDialog` (a getter, as `useDialog`), with `bind:open`. `DialogRoot` takes a `variant` prop and `useDialogVariant()` returns a getter for it. `AlertDialogRoot` forwards only the machine props of the spec, so there is no `modal`.
- `@kimak/tailwind`: alert dialog recipe, the dialog look in a narrower panel with no corner close button, and the action and cancel buttons in the Button look through the Button recipe's helpers (their own `data-scope` and `data-slot` stay). `dialog.recipe.ts` exports its look as helpers that the alert dialog and sheet recipes spread; the emitted dialog CSS is unchanged.
- `@kimak/ui-react`: `AlertDialog` sugar where `AlertDialogContent` bundles the portal, the overlay, and the content, and `AlertDialogAction` and `AlertDialogCancel` take the Button look (`variant`, `size`) and keep their own anatomy.
- `@kimak/ui-vue`: `AlertDialog` sugar with the same `AlertDialogContent`, `AlertDialogAction` and `AlertDialogCancel` (`variant`, `size`).
- `@kimak/ui-svelte`: `AlertDialog` sugar (`bind:open`) with the same `AlertDialogContent`, `AlertDialogAction` and `AlertDialogCancel` (`variant`, `size`).
