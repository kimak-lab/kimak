"use client";

import {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  type TabsRootProps,
} from "@kimak/headless-react/tabs";

/** Props of {@link Tabs}: the tabs machine props (`defaultValue`, `activationMode`, …) and the root `<div>` attributes. */
export type TabsProps = TabsRootProps;

/**
 * A set of tabs that each show one panel of content: the root `<div>` that runs the machine and
 * holds a `TabsList` of `TabsTrigger`s and one `TabsContent` per trigger. Give it a
 * `defaultValue`: without a value no tab is selected and no panel shows. Name the list with
 * `aria-label`.
 *
 * The parts are also available as static members (`Tabs.List`, `Tabs.Trigger`, `Tabs.Content`)
 * for client components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <Tabs defaultValue="account">
 *   <TabsList aria-label="Settings">
 *     <TabsTrigger value="account">Account</TabsTrigger>
 *     <TabsTrigger value="password">Password</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value="account">Manage your account.</TabsContent>
 *   <TabsContent value="password">Change your password.</TabsContent>
 * </Tabs>
 * ```
 */
export function Tabs(props: TabsProps) {
  return <TabsRoot {...props} />;
}

/** The headless root. Same as `TabsRoot`. */
Tabs.Root = TabsRoot;
/** The `role="tablist"` list of triggers. Same as `TabsList`. */
Tabs.List = TabsList;
/** One tab. Same as `TabsTrigger`. */
Tabs.Trigger = TabsTrigger;
/** The panel of one tab. Same as `TabsContent`. */
Tabs.Content = TabsContent;
