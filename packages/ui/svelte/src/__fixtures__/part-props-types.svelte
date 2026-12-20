<!--
  Type-level fixture, never rendered: `svelte-check` (the package's `typecheck`) fails when a
  product part that renders a `<button>` by default stops accepting the native button attributes
  or, composed with `as="a"`, the link attributes.
-->
<script lang="ts">
  import {
    Accordion,
    AccordionItem,
    AccordionTrigger,
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogTrigger,
    Collapsible,
    CollapsibleTrigger,
    Dialog,
    DialogClose,
    DialogTrigger,
    Popover,
    PopoverClose,
    PopoverTrigger,
    Sheet,
    SheetClose,
    SheetTrigger,
    Tabs,
    TabsTrigger,
    Toggle,
    ToggleGroup,
    ToggleGroupItem,
    Tooltip,
    TooltipTrigger,
  } from "../index.js";

  let busy = $state(false);
</script>

<Dialog>
  <DialogTrigger disabled={busy}>Open</DialogTrigger>
  <DialogTrigger as="a" href="#dialog" target="_self" rel="noreferrer" download>Open</DialogTrigger>
  <DialogClose disabled={busy}>Close</DialogClose>
  <DialogClose as="a" href="#dialog">Close</DialogClose>
</Dialog>

<AlertDialog>
  <AlertDialogTrigger disabled={busy}>Open</AlertDialogTrigger>
  <AlertDialogTrigger as="a" href="#alert">Open</AlertDialogTrigger>
  <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
  <AlertDialogCancel as="a" href="#alert">Cancel</AlertDialogCancel>
  <AlertDialogAction disabled={busy}>Confirm</AlertDialogAction>
  <AlertDialogAction as="a" href="#alert">Confirm</AlertDialogAction>
</AlertDialog>

<Sheet>
  <SheetTrigger disabled={busy}>Open</SheetTrigger>
  <SheetTrigger as="a" href="#sheet">Open</SheetTrigger>
  <SheetClose disabled={busy}>Close</SheetClose>
  <SheetClose as="a" href="#sheet">Close</SheetClose>
</Sheet>

<Popover>
  <PopoverTrigger disabled={busy}>Open</PopoverTrigger>
  <PopoverTrigger as="a" href="#popover">Open</PopoverTrigger>
  <PopoverClose disabled={busy}>Close</PopoverClose>
  <PopoverClose as="a" href="#popover">Close</PopoverClose>
</Popover>

<Collapsible>
  <CollapsibleTrigger disabled={busy}>Toggle</CollapsibleTrigger>
  <CollapsibleTrigger as="a" href="#collapsible">Toggle</CollapsibleTrigger>
</Collapsible>

<Accordion>
  <AccordionItem value="a">
    <AccordionTrigger disabled={busy}>A</AccordionTrigger>
    <AccordionTrigger as="a" href="#accordion">A</AccordionTrigger>
  </AccordionItem>
</Accordion>

<Tabs>
  <TabsTrigger value="a" disabled={busy}>A</TabsTrigger>
  <TabsTrigger value="b" as="a" href="#tabs">B</TabsTrigger>
</Tabs>

<Toggle disabled={busy}>Bold</Toggle>
<Toggle as="a" href="#toggle">Bold</Toggle>

<ToggleGroup>
  <ToggleGroupItem value="a" disabled={busy}>A</ToggleGroupItem>
  <ToggleGroupItem value="b" as="a" href="#toggle-group">B</ToggleGroupItem>
</ToggleGroup>

<Tooltip>
  <TooltipTrigger disabled={busy}>Hint</TooltipTrigger>
  <TooltipTrigger as="a" href="#tooltip">Hint</TooltipTrigger>
</Tooltip>
