"use client";

import { mergeProps } from "@kimak/headless-react";
import {
  AlertDialogAction as AlertDialogActionPart,
  AlertDialogCancel as AlertDialogCancelPart,
  AlertDialogContent as AlertDialogContentPart,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
  type AlertDialogActionProps as AlertDialogActionPartProps,
  type AlertDialogCancelProps as AlertDialogCancelPartProps,
  type AlertDialogContentProps as AlertDialogContentPartProps,
  type AlertDialogOverlayProps,
  type AlertDialogRootProps,
} from "@kimak/headless-react/alert-dialog";
import {
  alertDialogActionAttrs,
  alertDialogCancelAttrs,
  type ButtonSize,
  type ButtonVariant,
} from "./alert-dialog-attrs.js";

/** Props of {@link AlertDialog}: the alert dialog machine props (`open`, …) and the parts. */
export type AlertDialogProps = AlertDialogRootProps;

/**
 * The alert dialog root: runs the machine and provides it to `AlertDialogTrigger`,
 * `AlertDialogContent`, and the other parts. Renders no DOM.
 *
 * Use it for a decision that interrupts the user. It is modal, focus starts on
 * `AlertDialogCancel`, and a press outside does not close it.
 *
 * The parts are also available as static members (`AlertDialog.Trigger`,
 * `AlertDialog.Content`, …) for client components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <AlertDialog>
 *   <AlertDialogTrigger>Delete account</AlertDialogTrigger>
 *   <AlertDialogContent>
 *     <AlertDialogHeader>
 *       <AlertDialogTitle>Are you sure?</AlertDialogTitle>
 *       <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
 *     </AlertDialogHeader>
 *     <AlertDialogFooter>
 *       <AlertDialogCancel>Cancel</AlertDialogCancel>
 *       <AlertDialogAction variant="destructive" onClick={remove}>Delete</AlertDialogAction>
 *     </AlertDialogFooter>
 *   </AlertDialogContent>
 * </AlertDialog>
 * ```
 */
export function AlertDialog(props: AlertDialogProps) {
  return <AlertDialogRoot {...props} />;
}

/** Props of {@link AlertDialogContent}: the headless content props plus the bundled parts' options. */
export interface AlertDialogContentProps extends AlertDialogContentPartProps {
  /**
   * The portal target.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the backdrop `<div>`. */
  overlayProps?: Omit<AlertDialogOverlayProps, "forceMount">;
}

/**
 * The alert dialog panel with its plumbing: a portal, the overlay, and the `role="alertdialog"`
 * content. There is no close button in the corner: the dialog is left through
 * `AlertDialogAction` or `AlertDialogCancel`. Props other than the ones listed go to the
 * content.
 */
export function AlertDialogContent({
  children,
  container,
  overlayProps,
  forceMount,
  ...props
}: AlertDialogContentProps) {
  return (
    <AlertDialogPortal container={container}>
      <AlertDialogOverlay forceMount={forceMount} {...overlayProps} />
      <AlertDialogContentPart forceMount={forceMount} {...props}>
        {children}
      </AlertDialogContentPart>
    </AlertDialogPortal>
  );
}

/** Props of {@link AlertDialogAction}: the headless action props plus the button look props. */
export interface AlertDialogActionProps extends AlertDialogActionPartProps {
  /**
   * The button look, written as `data-variant`. A `data-variant` attribute passed directly wins.
   * Omit it for the default look.
   *
   * @default "default"
   */
  variant?: ButtonVariant;
  /**
   * The button size, written as `data-size`. A `data-size` attribute passed directly wins.
   *
   * @default "md"
   */
  size?: ButtonSize;
}

/**
 * The button that confirms the decision, in the Button look (default variant). A click closes
 * the alert dialog and runs your `onClick`. Pass `variant="destructive"` for an action that
 * deletes something.
 *
 * The part keeps its own `data-scope` and `data-slot`; the recipe gives it the Button look,
 * and `variant` and `size` write `data-variant` and `data-size`. Nothing is written when they
 * are omitted.
 */
export function AlertDialogAction({ variant, size, ...props }: AlertDialogActionProps) {
  return (
    <AlertDialogActionPart {...mergeProps(alertDialogActionAttrs({ variant, size }), props)} />
  );
}

/** Props of {@link AlertDialogCancel}: the headless cancel props plus the button look props. */
export interface AlertDialogCancelProps extends AlertDialogCancelPartProps {
  /**
   * The button look, written as `data-variant`. A `data-variant` attribute passed directly wins.
   * Omit it for the outline look.
   *
   * @default "outline"
   */
  variant?: ButtonVariant;
  /**
   * The button size, written as `data-size`. A `data-size` attribute passed directly wins.
   *
   * @default "md"
   */
  size?: ButtonSize;
}

/**
 * The button that dismisses the alert dialog without acting, in the Button look (outline
 * variant). It takes focus when the alert dialog opens.
 *
 * The part keeps its own `data-scope` and `data-slot`; the recipe gives it the Button look,
 * and `variant` and `size` write `data-variant` and `data-size`. Nothing is written when they
 * are omitted.
 */
export function AlertDialogCancel({ variant, size, ...props }: AlertDialogCancelProps) {
  return (
    <AlertDialogCancelPart {...mergeProps(alertDialogCancelAttrs({ variant, size }), props)} />
  );
}

/** The headless root. Same as {@link AlertDialog} itself. */
AlertDialog.Root = AlertDialogRoot;
/** The trigger button. Same as `AlertDialogTrigger`. */
AlertDialog.Trigger = AlertDialogTrigger;
/** The portalled overlay and panel. Same as {@link AlertDialogContent}. */
AlertDialog.Content = AlertDialogContent;
/** The layout part for the title and description. Same as `AlertDialogHeader`. */
AlertDialog.Header = AlertDialogHeader;
/** The layout part for the action and the cancel button. Same as `AlertDialogFooter`. */
AlertDialog.Footer = AlertDialogFooter;
/** The content's heading. Same as `AlertDialogTitle`. */
AlertDialog.Title = AlertDialogTitle;
/** The content's description. Same as `AlertDialogDescription`. */
AlertDialog.Description = AlertDialogDescription;
/** The confirming button. Same as {@link AlertDialogAction}. */
AlertDialog.Action = AlertDialogAction;
/** The dismissing button. Same as {@link AlertDialogCancel}. */
AlertDialog.Cancel = AlertDialogCancel;
