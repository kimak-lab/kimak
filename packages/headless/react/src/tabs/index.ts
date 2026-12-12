import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "./tabs.js";

export {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  useTabs,
  type TabsContentProps,
  type TabsListProps,
  type TabsRootProps,
  type TabsTriggerProps,
} from "./tabs.js";
export { tabsAnatomy } from "@kimak/spec";

/**
 * The tabs parts as one namespace: `Tabs.Root`, `Tabs.List`, `Tabs.Trigger`, `Tabs.Content`.
 *
 * Assembled here, outside the `"use client"` module, so the members are client references that
 * Server Components can render too. The flat names (`TabsTrigger`) are the same components.
 */
export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
};
