---
"@kimak/spec": patch
"@kimak/ui-react": patch
"@kimak/ui-vue": patch
"@kimak/ui-svelte": patch
---

Add `portalled` to the product `HoverCardContent`.

- `@kimak/ui-react`, `@kimak/ui-vue`, `@kimak/ui-svelte`: `HoverCardContent` takes `portalled` (default `true`), like `PopoverContent`. With `portalled={false}` the card renders next to the trigger, so Tab from the trigger reaches the links inside it.
- `@kimak/spec`: the Hover Card ARIA note about keyboard reach names `portalled={false}` and leaving `HoverCardPortal` out of the headless parts.
