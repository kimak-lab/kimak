---
"@kimak/spec": patch
"@kimak/core": patch
"@kimak/headless-react": patch
"@kimak/headless-vue": patch
"@kimak/headless-svelte": patch
"@kimak/ui-react": patch
"@kimak/ui-vue": patch
"@kimak/ui-svelte": patch
---

Render no overlay while a dialog or a sheet is not modal.

- `@kimak/core`: `DialogApi` (and so `SheetApi` and `AlertDialogApi`) has `modal`, the resolved `modal` prop under the variant's default.
- `@kimak/headless-react`, `@kimak/headless-vue`, `@kimak/headless-svelte`: `DialogOverlay` (and `SheetOverlay`) renders nothing while `modal` is `false`, even with `forceMount`. A press on the page behind a non-modal dialog still closes it and reaches the element pressed. The alert dialog is always modal and keeps its overlay.
- `@kimak/ui-react`, `@kimak/ui-vue`, `@kimak/ui-svelte`: `<Dialog modal={false}>` and `<Sheet modal={false}>` no longer dim or block the page, because `DialogContent` and `SheetContent` render the overlay through these parts.
- `@kimak/spec`: the overlay part and the `modal` prop say that a non-modal dialog renders no overlay.
