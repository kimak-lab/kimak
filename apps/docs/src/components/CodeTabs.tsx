import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kimak/ui-react";
import { FrameworkToggle } from "./FrameworkToggle";
import { IconLibraryPicker } from "./IconLibraryPicker";

/** One tab of a {@link CodeTabs} frame. Its panel is the Astro named slot of the same name. */
export interface CodeTab {
  value: string;
  label: string;
}

interface CodeTabsProps {
  /** Names the tab list. */
  label: string;
  tabs: readonly CodeTab[];
  /** The tab shown first. */
  defaultValue: string;
  /** `demo` for a demo frame (the table of contents skips headings inside), `pkg` for an install command. */
  kind: "demo" | "pkg";
  /** Shows the framework toggle in the toolbar. */
  frameworkToggle?: boolean;
  /** Shows the icon library menu in the toolbar. */
  iconLibraryPicker?: boolean;
  /** Astro named slot `copy`: the copy button, which scripts/prefs.ts drives. */
  copy?: ReactNode;
}

/**
 * A code frame with a Kimak Tabs toolbar: the tabs at the start, the framework toggle, the icon
 * library menu and the copy button at the end, and one panel per tab.
 *
 * Use it from Astro (Demo.astro, PackageTabs.astro) and pass each panel as a named slot that
 * matches a tab `value`. Panels stay mounted (`forceMount`, hidden while inactive): they are
 * static HTML that can hold other islands, such as the live previews of a demo, and unmounting
 * them would tear those islands down.
 */
export function CodeTabs(props: CodeTabsProps) {
  const { label, tabs, defaultValue, kind, frameworkToggle, iconLibraryPicker, copy } = props;
  // Astro passes named slots as props of the same name.
  const panels = props as unknown as Record<string, ReactNode>;

  return (
    <Tabs
      defaultValue={defaultValue}
      className="my-6 gap-0 overflow-hidden rounded-[calc(var(--radius)+0.25rem)] border border-border bg-docs-code"
      data-demo={kind === "demo" ? "" : undefined}
      data-pkg={kind === "pkg" ? "" : undefined}
      data-copy-root=""
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-3 py-[0.55rem]">
        <TabsList aria-label={label}>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="flex flex-wrap items-center gap-[0.45rem]">
          {iconLibraryPicker ? <IconLibraryPicker /> : null}
          {frameworkToggle ? <FrameworkToggle /> : null}
          {copy}
        </div>
      </div>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} forceMount className="rounded-none">
          {panels[tab.value]}
        </TabsContent>
      ))}
    </Tabs>
  );
}
