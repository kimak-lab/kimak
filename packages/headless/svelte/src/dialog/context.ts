import type { DialogApi, DialogService, DialogVariant } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The dialog api with Svelte prop bags. */
export type SvelteDialogApi = DialogApi<SveltePropTypes>;

/** What `DialogRoot` provides to its parts. */
export interface DialogContextValue {
  /** Returns the current dialog api. Reactive: read it inside `$derived` or markup. */
  getApi: () => SvelteDialogApi;
  /** Returns the variant the root was given. Reactive: read it inside `$derived`, `$effect`, or markup. */
  getVariant: () => DialogVariant;
  /** The dialog service. Plain object; `service.refs` holds the mounted part nodes. */
  service: DialogService;
}

/** Reads and provides the context of the closest `DialogRoot`. */
export const [useDialogContext, provideDialogContext] = createContext<DialogContextValue>("Dialog");

/**
 * Returns the service of the closest `DialogRoot`, for a component built on the dialog machine
 * (Alert Dialog, Sheet) that connects it under its own variant. Throws outside a root. Most
 * code wants {@link useDialog}.
 *
 * @example
 * ```ts
 * const service = useDialogService();
 * const api = $derived.by(() => connectDialog(tracked(service), normalizeProps, alertDialogVariant));
 * ```
 */
export function useDialogService(): DialogService {
  return useDialogContext().service;
}

/**
 * Returns a getter for the {@link DialogVariant} of the closest `DialogRoot`: the plain dialog
 * unless the root was given a `variant`. A component built on the dialog parts (Alert Dialog,
 * Sheet) reads it to connect the machine under its own anatomy and role. Like {@link useDialog}
 * it returns a getter, so reads stay reactive.
 *
 * @example
 * ```ts
 * const getVariant = useDialogVariant();
 * const role = $derived(getVariant().role);
 * ```
 */
export function useDialogVariant(): () => DialogVariant {
  return useDialogContext().getVariant;
}

/**
 * Reads the dialog api from inside `DialogRoot`, for example to close the dialog from custom
 * content. Returns a getter, so reads stay reactive inside `$derived` and markup.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getDialog = useDialog();
 * </script>
 *
 * <button type="button" onclick={() => getDialog().setOpen(false)}>Confirm</button>
 * ```
 */
export function useDialog(): () => SvelteDialogApi {
  return useDialogContext().getApi;
}
