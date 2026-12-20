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

Add Tabs (React, Vue, and Svelte).

- `@kimak/spec`: `tabsSpec` and `tabsAnatomy` (root, list, trigger, content), `tabsActivationModes`, and the `tabsDataStates` (`active`, `inactive`).
- `@kimak/core`: `createTabsMachine`, `connectTabs`, the slice selectors `selectTabsTriggerState` and `selectTabsContentState`, and `getTabsIds`, `getTabsTriggerId`, `getTabsContentId`. One tab stop with a roving tabindex, `activationMode` `automatic` or `manual`, and ARIA references that exist only while the other part is rendered.
- `@kimak/headless-react`: compound `Tabs` parts (`TabsRoot`, `TabsList`, `TabsTrigger`, `TabsContent`) and `useTabs`. Triggers and panels subscribe to their own slice; `TabsContent` is a presence part with `forceMount`.
- `@kimak/tailwind`: tabs recipe targeting the anatomy selectors.
- `@kimak/ui-react`: `Tabs`, `TabsList`, `TabsTrigger`, and `TabsContent`, with the parts as static members of `Tabs`.
- `@kimak/headless-vue`: compound `Tabs` parts (`TabsRoot` with `v-model:value` next to `onValueChange`, `TabsList`, `TabsTrigger`, `TabsContent`) and `useTabs()` (returns a getter). The root does not re-render on selection or focus; the list renders its slot through `SlotBoundary`, and triggers and panels subscribe to their own slice.
- `@kimak/ui-vue`: `Tabs`, `TabsList`, `TabsTrigger`, and `TabsContent`, with the parts as static members of `Tabs`. Supports `v-model:value`.
- `@kimak/headless-svelte`: compound `Tabs` parts (`TabsRoot` with `bind:value` next to `onValueChange`, `TabsList`, `TabsTrigger`, `TabsContent`) and `useTabs()` (returns a getter). The root derives its props from a small slice of the machine props, so it does not update on selection or focus; triggers and panels subscribe to their own slice.
- `@kimak/ui-svelte`: `Tabs`, `TabsList`, `TabsTrigger`, and `TabsContent`, with the parts as static members of `Tabs`. Supports `bind:value`.
