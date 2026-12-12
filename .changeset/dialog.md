---
"@kimak/spec": minor
"@kimak/core": minor
"@kimak/headless-react": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
---

Add Dialog, a modal window over the page (React only for now).

- `@kimak/spec`: `dialogSpec` and `dialogAnatomy` (trigger, overlay, content, header, title, description, footer, close; there is no root element), `dialogContentAttrs()`.
- `@kimak/core`: `createDialogMachine`, `connectDialog`, `getDialogIds`, and `trackDialog`, which composes the platform utilities: a dismissable layer, a focus scope that traps Tab while modal, `lockScroll`, and `markOthersInert`. Nested dialogs work through the shared stacks and counts. `DialogVariant` (`dialogVariant`, `getDialogBehavior`) lets a component built on the dialog machine, such as Alert Dialog or Sheet, change the anatomy, the content role, the behavior defaults, and the initial focus.
- `@kimak/headless-react`: compound `Dialog` parts (`DialogRoot`, `DialogTrigger`, `DialogPortal`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`), `useDialog`, and `useDialogService`.
- `@kimak/tailwind`: dialog recipe with a dimmed overlay, a centered panel, header and footer layout, a corner close button drawn in CSS while it is empty, and enter and exit motion.
- `@kimak/ui-react`: `Dialog` sugar where `DialogContent` bundles the portal, the overlay, the content, and a close button (`showCloseButton`, `closeLabel`).
