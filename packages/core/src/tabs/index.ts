export {
  connectTabs,
  getTabsContentId,
  getTabsIds,
  getTabsTriggerId,
  type TabsApi,
} from "./tabs.connect.js";
export {
  createTabsMachine,
  getTabsValue,
  selectTabsContentState,
  selectTabsTriggerState,
  type TabsService,
} from "./tabs.machine.js";
export {
  tabsDefaults,
  type TabsContentProps,
  type TabsContentState,
  type TabsContext,
  type TabsEvent,
  type TabsProps,
  type TabsTriggerProps,
  type TabsTriggerState,
} from "./tabs.types.js";
