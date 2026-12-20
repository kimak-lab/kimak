---
"@kimak/spec": minor
"@kimak/core": minor
"@kimak/headless-react": minor
"@kimak/ui-react": minor
"@kimak/headless-vue": minor
"@kimak/ui-vue": minor
"@kimak/headless-svelte": minor
"@kimak/ui-svelte": minor
"@kimak/tailwind": minor
---

Add Toast: spec and core, the adapters for React, Vue, and Svelte, the recipe, and the sugar for all three.

- `@kimak/spec`: `toastSpec` and `toastAnatomy` (viewport, root, title, description, action, close), `toastTypes`, `toastPlacements`, and the types `ToasterProps` (the toaster options, documented as the props of `Toaster`) and `ToastOptions` (the options of one toast, documented on the `root` part). `KeyCode` gains `"F8"`, and the shortcut rows of the toast use it.
- `@kimak/core`: `createToaster()`, a store that lives outside any component (`toast`, `success`, `error`, `warning`, `info`, `loading`, `update`, `dismiss`, `remove`, `promise`, `subscribe`, `getSnapshot`, `getToast`) built on a kernel service whose context holds the toasts. `connectToaster()` returns the props of the viewport and of each toast, and `trackToaster()` runs the lifetimes (pausable timers, paused by the pointer, focus, and a hidden page), the `F8` shortcut, Escape, and focus hand-off when a toast closes. The region stays usable while a modal dialog is open: a press or focus inside it does not count as outside for the layers below it. `createToastFunction(toaster)` returns the callable facade (`toast("Saved")`, `toast("Saved", { description })`, `toast({ title })`, `toast.success()`, `toast.promise()`, `toast.dismiss()`). The toaster option `closeLabel` (default `Close`) names the close button, and without a `dir` option the region emits no `dir` and follows the direction of the document.
- `@kimak/headless-react`: `Toaster` (the region, in a portal, with an optional render function `(toast) => ReactNode`), the parts `ToastRoot`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose`, the `Toast` namespace, and the hooks `useToast()` and `useToaster()`. Each toast follows only its own data. `createToaster` and `createToastFunction` are re-exported.
- `@kimak/ui-react`: `toast` and `toaster` (one default toaster created at module level, safe to import on a server) and `Toaster`, which shows the default toaster unless it is given one. Own toasters: `createToaster()` and `createToastFunction()`.
- `@kimak/headless-vue`: `Toaster` (the region, in the shared portal, with a scoped default slot `#default="{ toast }"`), the parts `ToastRoot`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose`, the `Toast` namespace, and the hooks `useToast()` (a getter of the toast) and `useToaster()`. Each toast is its own component behind the slot, so a change to one toast re-renders that toast only. A `Toaster` given another `toaster` follows it and stops the old one.
- `@kimak/ui-vue`: `toast` and `toaster` (one default toaster created at module level, safe to import on a server) and `Toaster`, which shows the default toaster unless it is given one.
- `@kimak/headless-svelte`: `Toaster` (the region, moved into `body` or a `container`, with a `children` snippet `{#snippet children(toast)}`), the parts `ToastRoot`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose`, the `Toast` namespace, and the hooks `useToast()` (a getter of the toast) and `useToaster()`. Each toast is its own component behind the snippet, so a change to one toast updates that toast only. A `Toaster` given another `toaster` follows it and stops the old one. The region follows the toaster with `createSubscriber`: it listens only while it is mounted in the browser, so a module-level toaster collects no listeners during server rendering.
- `@kimak/ui-svelte`: `toast` and `toaster` (one default toaster created at module level, safe to import on a server) and `Toaster`, which shows the default toaster unless it is given one.
- `@kimak/tailwind`: the `toast` recipe (region placement per `data-placement`, popover surface, a CSS mark per type, small outline action, ghost close button, motion: a toast grows from no height as it enters and collapses as it leaves, so the others glide). A toast is a grid with one content column: every child but the action and the close button goes to it, stacked in rows, so a custom renderer's wrapper fills it next to the mark. The theme gains the tokens `--success`, `--warning`, and `--info` (light and dark) for status marks.
