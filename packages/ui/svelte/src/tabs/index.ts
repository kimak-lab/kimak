import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "@kimak/headless-svelte/tabs";
import TabsComponent from "./tabs.svelte";

export { TabsContent, TabsList, TabsRoot, TabsTrigger };

/**
 * A set of tabs: the headless root. Also carries the root (`Tabs.Root`) and the headless parts
 * (`Tabs.List`, `Tabs.Trigger`, `Tabs.Content`) as static members, the same components as the flat
 * exports.
 */
export const Tabs = Object.assign(TabsComponent, {
  Root: TabsRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
});

export { useTabs } from "@kimak/headless-svelte/tabs";
export type {
  TabsContentProps,
  TabsListProps,
  TabsRootProps,
  TabsTriggerProps,
} from "@kimak/headless-svelte/tabs";
export type { TabsProps } from "./tabs.svelte";
