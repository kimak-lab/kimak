<!--
  @component
  A set of tabs that each show one panel of content: the headless root `<div>`
  that runs the machine and holds a `TabsList` of `TabsTrigger`s and one
  `TabsContent` per trigger. Give it a `defaultValue` (or bind `value`):
  without a value no tab is selected and no panel shows. Name the list with
  `aria-label`. Supports `bind:value` next to `onValueChange`.

  `Tabs.Root` is the same root, and `Tabs.List`, `Tabs.Trigger`, and
  `Tabs.Content` are the flat parts.

  ```svelte
  <Tabs bind:value={tab}>
    <TabsList aria-label="Settings">
      <TabsTrigger value="account">Account</TabsTrigger>
      <TabsTrigger value="password">Password</TabsTrigger>
    </TabsList>
    <TabsContent value="account">Manage your account.</TabsContent>
    <TabsContent value="password">Change your password.</TabsContent>
  </Tabs>
  ```
-->
<script lang="ts">
  import { TabsRoot, type TabsRootProps } from "@kimak/headless-svelte/tabs";

  /** Props of `Tabs`: the headless root props. */
  export type TabsProps = TabsRootProps;

  let { value = $bindable(), children, ...props }: TabsProps = $props();
</script>

<TabsRoot bind:value {...props}>
  {@render children?.()}
</TabsRoot>
