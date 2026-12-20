import {
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetRoot,
  SheetTitle,
  SheetTrigger,
} from "@kimak/headless-svelte/sheet";
import SheetContent from "./content.svelte";
import SheetComponent from "./sheet.svelte";

export {
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
};

/**
 * The sheet root. Also carries the parts as static members (`Sheet.Root`, `Sheet.Trigger`,
 * `Sheet.Content`, `Sheet.Header`, `Sheet.Footer`, `Sheet.Title`, `Sheet.Description`,
 * `Sheet.Close`). `Sheet.Content` is the sugar content (portal + overlay + content + close
 * button), like the flat `SheetContent`.
 */
export const Sheet = Object.assign(SheetComponent, {
  Root: SheetRoot,
  Trigger: SheetTrigger,
  Content: SheetContent,
  Header: SheetHeader,
  Footer: SheetFooter,
  Title: SheetTitle,
  Description: SheetDescription,
  Close: SheetClose,
});

export { useSheet } from "@kimak/headless-svelte/sheet";
export type {
  SheetCloseProps,
  SheetDescriptionProps,
  SheetFooterProps,
  SheetHeaderProps,
  SheetTitleProps,
  SheetTriggerProps,
} from "@kimak/headless-svelte/sheet";
export type { SheetContentProps } from "./content.svelte";
export type { SheetProps } from "./sheet.svelte";
export { sheetContentAttrs, sheetSides, type SheetSide } from "./sheet-attrs.js";
