import type { Toaster as ToasterStore, ToastData } from "@kimak/core";
import type { Snippet } from "svelte";
import type { ButtonPartProps, PartProps } from "../types.js";

/**
 * The `children` snippet of a {@link ToasterProps | Toaster}: it receives one toast and renders
 * its content, which must contain exactly one `ToastRoot`. Its reads of the toast are reactive, so
 * a change to that toast updates what it renders and nothing else.
 */
export type ToastRenderer = Snippet<[toast: ToastData]>;

/** Props of `Toaster`: the toaster, where to render, the viewport's host attributes, and the snippet. */
export interface ToasterProps extends Omit<PartProps<HTMLDivElement>, "children"> {
  /** The toaster whose toasts this region shows. Create it once, outside any component. */
  toaster: ToasterStore;
  /**
   * The element the region is rendered into.
   * @default document.body
   */
  container?: HTMLElement | null;
  /**
   * Renders the content of one toast. It renders exactly one `ToastRoot` with the parts inside.
   * Without it each toast renders its title, description, action, and close button, as it has
   * them.
   */
  children?: ToastRenderer;
}

/** Props of `ToastRoot`: the `<div>` attributes, `as`, and `ref`. */
export type ToastRootProps = PartProps<HTMLDivElement>;

/** Props of `ToastTitle`: the `<div>` attributes, `as`, and `ref`. Children replace the title. */
export type ToastTitleProps = PartProps<HTMLDivElement>;

/** Props of `ToastDescription`: the `<div>` attributes, `as`, and `ref`. Children replace the text. */
export type ToastDescriptionProps = PartProps<HTMLDivElement>;

/** Props of `ToastAction`: the native `<button>` attributes, `as`, and `ref`. Children replace the label. */
export type ToastActionProps = ButtonPartProps;

/** Props of `ToastClose`: the native `<button>` attributes, `as`, and `ref`. Children replace the cross. */
export type ToastCloseProps = ButtonPartProps;
