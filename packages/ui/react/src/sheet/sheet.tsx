"use client";

import { mergeProps } from "@kimak/headless-react";
import {
  SheetClose,
  SheetContent as SheetContentPart,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetRoot,
  SheetTitle,
  SheetTrigger,
  type SheetContentProps as SheetContentPartProps,
  type SheetOverlayProps,
  type SheetRootProps,
} from "@kimak/headless-react/sheet";
import { sheetContentAttrs, type SheetSide } from "./sheet-attrs.js";

/** Props of {@link Sheet}: the sheet machine props (`open`, `modal`, …) and the parts. */
export type SheetProps = SheetRootProps;

/**
 * The sheet root: runs the machine and provides it to `SheetTrigger`, `SheetContent`, and the
 * other parts. Renders no DOM.
 *
 * The parts are also available as static members (`Sheet.Trigger`, `Sheet.Content`, …) for
 * client components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <Sheet>
 *   <SheetTrigger>Open filters</SheetTrigger>
 *   <SheetContent side="left">
 *     <SheetHeader>
 *       <SheetTitle>Filters</SheetTitle>
 *       <SheetDescription>Narrow the results.</SheetDescription>
 *     </SheetHeader>
 *     <SheetFooter>
 *       <SheetClose>Done</SheetClose>
 *     </SheetFooter>
 *   </SheetContent>
 * </Sheet>
 * ```
 */
export function Sheet(props: SheetProps) {
  return <SheetRoot {...props} />;
}

/** Props of {@link SheetContent}: the headless content props plus the bundled parts' options. */
export interface SheetContentProps extends SheetContentPartProps {
  /**
   * The screen edge the sheet is attached to, written as `data-side`. The sides are physical:
   * `right` stays on the right in right-to-left text. A `data-side` attribute passed directly
   * wins.
   *
   * @default "right"
   */
  side?: SheetSide;
  /**
   * Renders a close button in the corner of the content. It is empty, so the recipe draws a
   * cross in it, and its accessible name is `closeLabel`.
   *
   * @default true
   */
  showCloseButton?: boolean;
  /**
   * The accessible name of the corner close button.
   *
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * The portal target.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the backdrop `<div>`, which a non-modal sheet does not render. */
  overlayProps?: Omit<SheetOverlayProps, "forceMount">;
}

/**
 * The sheet panel with its plumbing: a portal, the overlay, the `role="dialog"` content fixed to
 * `side`, and a close button in the corner after the children. The overlay renders only while the
 * sheet is modal. Props other than the ones listed go to the content.
 */
export function SheetContent({
  children,
  side,
  showCloseButton = true,
  closeLabel = "Close",
  container,
  overlayProps,
  forceMount,
  ...props
}: SheetContentProps) {
  return (
    <SheetPortal container={container}>
      <SheetOverlay forceMount={forceMount} {...overlayProps} />
      <SheetContentPart forceMount={forceMount} {...mergeProps(sheetContentAttrs({ side }), props)}>
        {children}
        {showCloseButton ? <SheetClose aria-label={closeLabel} /> : null}
      </SheetContentPart>
    </SheetPortal>
  );
}

/** The headless root. Same as {@link Sheet} itself. */
Sheet.Root = SheetRoot;
/** The trigger button. Same as `SheetTrigger`. */
Sheet.Trigger = SheetTrigger;
/** The portalled overlay and panel. Same as {@link SheetContent}. */
Sheet.Content = SheetContent;
/** The layout part for the title and description. Same as `SheetHeader`. */
Sheet.Header = SheetHeader;
/** The layout part for the actions. Same as `SheetFooter`. */
Sheet.Footer = SheetFooter;
/** The content's heading. Same as `SheetTitle`. */
Sheet.Title = SheetTitle;
/** The content's description. Same as `SheetDescription`. */
Sheet.Description = SheetDescription;
/** A button that closes the sheet. Same as `SheetClose`. */
Sheet.Close = SheetClose;
