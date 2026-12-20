<!--
  Type-level fixture, never rendered: `svelte-check` (the package's `typecheck`) fails when a part
  that renders a `<button>` by default stops accepting the native button attributes or, composed
  with `as="a"`, the link attributes. The runtime half is in each family's own suite.
-->
<script lang="ts">
  import { AccordionRoot, AccordionItem, AccordionTrigger } from "../accordion/index.js";
  import {
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogRoot,
    AlertDialogTrigger,
  } from "../alert-dialog/index.js";
  import { CollapsibleRoot, CollapsibleTrigger } from "../collapsible/index.js";
  import { DialogClose, DialogRoot, DialogTrigger } from "../dialog/index.js";
  import { PopoverClose, PopoverRoot, PopoverTrigger } from "../popover/index.js";
  import { SheetClose, SheetRoot, SheetTrigger } from "../sheet/index.js";
  import { TabsRoot, TabsTrigger } from "../tabs/index.js";
  import { ToggleRoot } from "../toggle/index.js";
  import { ToggleGroupItem, ToggleGroupRoot } from "../toggle-group/index.js";
  import { TooltipRoot, TooltipTrigger } from "../tooltip/index.js";

  let busy = $state(false);
</script>

<DialogRoot>
  <DialogTrigger disabled={busy}>Open</DialogTrigger>
  <DialogTrigger as="a" href="#dialog" target="_self" rel="noreferrer" download>Open</DialogTrigger>
  <DialogClose disabled={busy}>Close</DialogClose>
  <DialogClose as="a" href="#dialog" target="_self" rel="noreferrer" download>Close</DialogClose>
</DialogRoot>

<AlertDialogRoot>
  <AlertDialogTrigger disabled={busy}>Open</AlertDialogTrigger>
  <AlertDialogTrigger as="a" href="#alert">Open</AlertDialogTrigger>
  <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
  <AlertDialogCancel as="a" href="#alert">Cancel</AlertDialogCancel>
  <AlertDialogAction disabled={busy}>Confirm</AlertDialogAction>
  <AlertDialogAction as="a" href="#alert">Confirm</AlertDialogAction>
</AlertDialogRoot>

<SheetRoot>
  <SheetTrigger disabled={busy}>Open</SheetTrigger>
  <SheetTrigger as="a" href="#sheet">Open</SheetTrigger>
  <SheetClose disabled={busy}>Close</SheetClose>
  <SheetClose as="a" href="#sheet" target="_self" rel="noreferrer" download>Close</SheetClose>
</SheetRoot>

<PopoverRoot>
  <PopoverTrigger disabled={busy}>Open</PopoverTrigger>
  <PopoverTrigger as="a" href="#popover">Open</PopoverTrigger>
  <PopoverClose disabled={busy}>Close</PopoverClose>
  <PopoverClose as="a" href="#popover">Close</PopoverClose>
</PopoverRoot>

<CollapsibleRoot>
  <CollapsibleTrigger disabled={busy}>Toggle</CollapsibleTrigger>
  <CollapsibleTrigger as="a" href="#collapsible">Toggle</CollapsibleTrigger>
</CollapsibleRoot>

<AccordionRoot>
  <AccordionItem value="a">
    <AccordionTrigger disabled={busy}>A</AccordionTrigger>
    <AccordionTrigger as="a" href="#accordion">A</AccordionTrigger>
  </AccordionItem>
</AccordionRoot>

<TabsRoot>
  <TabsTrigger value="a" disabled={busy}>A</TabsTrigger>
  <TabsTrigger value="b" as="a" href="#tabs">B</TabsTrigger>
</TabsRoot>

<ToggleRoot disabled={busy}>Bold</ToggleRoot>
<ToggleRoot as="a" href="#toggle">Bold</ToggleRoot>

<ToggleGroupRoot>
  <ToggleGroupItem value="a" disabled={busy}>A</ToggleGroupItem>
  <ToggleGroupItem value="b" as="a" href="#toggle-group">B</ToggleGroupItem>
</ToggleGroupRoot>

<TooltipRoot>
  <TooltipTrigger disabled={busy}>Hint</TooltipTrigger>
  <TooltipTrigger as="a" href="#tooltip">Hint</TooltipTrigger>
</TooltipRoot>
