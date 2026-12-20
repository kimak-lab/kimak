import TabsContent from "./content.svelte";
import TabsList from "./list.svelte";
import TabsRoot from "./root.svelte";
import TabsTrigger from "./trigger.svelte";

export { TabsContent, TabsList, TabsRoot, TabsTrigger };

/** The tabs parts as one namespace: `Tabs.Root`, `Tabs.List`, `Tabs.Trigger`, `Tabs.Content`. */
export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
};

export { useTabs } from "./context.js";
export type { TabsContentProps, TabsListProps, TabsRootProps, TabsTriggerProps } from "./types.js";
export { tabsAnatomy } from "@kimak/spec";
