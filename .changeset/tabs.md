---
"@kimak/spec": minor
"@kimak/core": minor
"@kimak/headless-react": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
---

Add Tabs (React only for now).

- `@kimak/spec`: `tabsSpec` and `tabsAnatomy` (root, list, trigger, content), `tabsActivationModes`, and the `tabsDataStates` (`active`, `inactive`).
- `@kimak/core`: `createTabsMachine`, `connectTabs`, the slice selectors `selectTabsTriggerState` and `selectTabsContentState`, and `getTabsIds`, `getTabsTriggerId`, `getTabsContentId`. One tab stop with a roving tabindex, `activationMode` `automatic` or `manual`, and ARIA references that exist only while the other part is rendered.
- `@kimak/headless-react`: compound `Tabs` parts (`TabsRoot`, `TabsList`, `TabsTrigger`, `TabsContent`) and `useTabs`. Triggers and panels subscribe to their own slice; `TabsContent` is a presence part with `forceMount`.
- `@kimak/tailwind`: tabs recipe targeting the anatomy selectors.
- `@kimak/ui-react`: `Tabs`, `TabsList`, `TabsTrigger`, and `TabsContent`, with the parts as static members of `Tabs`.
