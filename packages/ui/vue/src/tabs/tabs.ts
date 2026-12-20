import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "@kimak/headless-vue/tabs";

export type { TabsRootProps as TabsProps } from "@kimak/headless-vue/tabs";

/**
 * A set of tabs that each show one panel of content: the root `<div>` that runs the machine and
 * holds a `TabsList` of `TabsTrigger`s and one `TabsContent` per trigger. Give it a
 * `defaultValue`: without a value no tab is selected and no panel shows. Name the list with
 * `aria-label`. Supports `v-model:value`.
 *
 * A copy of the headless `TabsRoot`, so the static members below do not leak onto the headless
 * component. The flat parts (`TabsTrigger`, `TabsContent`, …) are the primary API; `Tabs.List`,
 * `Tabs.Trigger`, and `Tabs.Content` are the same components.
 *
 * @example
 * ```vue
 * <Tabs v-model:value="tab" default-value="account">
 *   <TabsList aria-label="Settings">
 *     <TabsTrigger value="account">Account</TabsTrigger>
 *     <TabsTrigger value="password">Password</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value="account">Manage your account.</TabsContent>
 *   <TabsContent value="password">Change your password.</TabsContent>
 * </Tabs>
 * ```
 */
export const Tabs = Object.assign({ ...TabsRoot, name: "KimakTabs" } as typeof TabsRoot, {
  /** The headless root. Same as `TabsRoot`. */
  Root: TabsRoot,
  /** The `role="tablist"` list of triggers. Same as `TabsList`. */
  List: TabsList,
  /** One tab. Same as `TabsTrigger`. */
  Trigger: TabsTrigger,
  /** The panel of one tab. Same as `TabsContent`. */
  Content: TabsContent,
});

export { TabsContent, TabsList, TabsTrigger };
