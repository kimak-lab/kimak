import {
  createToaster,
  createToastFunction,
  type ToasterStore,
} from "@kimak/headless-svelte/toast";

/**
 * The default toaster: the store behind `toast` and the `Toaster` that has no `toaster` prop.
 * Creating it touches no DOM, so importing this module is safe during server rendering.
 *
 * Its options (placement, duration, max, label, closeLabel, hotkey, direction) are the defaults of
 * `createToaster()` and cannot be changed after creation. To change them, make your own toaster
 * and its `toast` function, and give the toaster to `Toaster`:
 *
 * ```ts
 * const myToaster = createToaster({ placement: "top", max: 5 });
 * export const myToast = createToastFunction(myToaster);
 * // <Toaster toaster={myToaster} />
 * ```
 */
export const toaster: ToasterStore = createToaster();

/**
 * Shows toasts from anywhere, in the shadcn and Sonner calling style, on the default `toaster`:
 * `toast("Saved")`, `toast("Saved", { description: "…" })`, `toast.success("Saved")`, `toast.error("Could not save")`,
 * `toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Failed" })`,
 * `toast.dismiss(id)`. Render one `Toaster` for it.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   import { toast, Toaster } from "@kimak/ui-svelte/toast";
 * </script>
 *
 * <Toaster />
 * <button onclick={() => toast.success("Saved", { description: "Your changes are safe" })}>
 *   Save
 * </button>
 * ```
 */
export const toast = createToastFunction(toaster);
