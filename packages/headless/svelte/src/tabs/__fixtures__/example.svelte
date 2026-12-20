<!-- Three tabs between two plain buttons, so Tab has somewhere to come from and go. -->
<script lang="ts">
  import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "../index.js";
  import type { TabsRootProps } from "../types.js";

  const LABELS = { account: "Account", password: "Password", team: "Team" } as const;

  let {
    disabledTabs = [],
    forceMountPanels,
    ...props
  }: Omit<TabsRootProps, "children"> & {
    disabledTabs?: string[];
    forceMountPanels?: boolean;
  } = $props();
</script>

<button type="button">Before</button>
<TabsRoot defaultValue="password" {...props}>
  <TabsList aria-label="Settings">
    {#each Object.entries(LABELS) as [value, label] (value)}
      <TabsTrigger {value} disabled={disabledTabs.includes(value)}>{label}</TabsTrigger>
    {/each}
  </TabsList>
  {#each Object.entries(LABELS) as [value, label] (value)}
    <TabsContent {value} forceMount={forceMountPanels}>{label} panel</TabsContent>
  {/each}
</TabsRoot>
<button type="button">After</button>
