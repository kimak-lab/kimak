import {
  Toaster as ToasterRegion,
  createToaster,
  createToastFunction,
  type ToasterStore,
} from "@kimak/headless-vue/toast";
import { asProp } from "@kimak/headless-vue";
import { defineComponent, h, type PropType, type VNode } from "vue";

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
 * // h(Toaster, { toaster: myToaster })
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
 * ```vue
 * <script setup lang="ts">
 * import { toast, Toaster } from "@kimak/ui-vue/toast";
 * </script>
 *
 * <template>
 *   <Toaster />
 *   <button @click="toast.success('Saved', { description: 'Your changes are safe' })">Save</button>
 * </template>
 * ```
 */
export const toast = createToastFunction(toaster);

/** Props of {@link Toaster}: the headless region props, with an optional `toaster`. */
export interface ToasterProps {
  /**
   * The toaster whose toasts this region shows. Pass your own, made with `createToaster()`, to
   * change the placement, the duration, or the number of toasts shown at once.
   *
   * @default toaster
   */
  toaster?: ToasterStore;
  /**
   * The element the region is rendered into.
   * @default document.body
   */
  container?: HTMLElement | null;
  /**
   * Host tag of the viewport.
   * @default "div"
   */
  as?: string;
}

/**
 * The region that shows the toasts of a toaster, in a portal: render it once, anywhere in the
 * tree. Each toast shows its title, its description, its action button, and a close button, as
 * it has them; the Tailwind recipe draws the mark of its type, the cross of the close button, and
 * the spinner of a loading toast, so there is no icon dependency. Fill the scoped default slot
 * (`#default="{ toast }"`) to render the content of a toast yourself. Attributes go to the
 * viewport.
 *
 * It shows the default `toaster` unless you give it one. A toast created before the region
 * mounted shows when it does, and nothing is rendered on the server.
 *
 * @example
 * ```vue
 * <Toaster />
 *
 * <Toaster :toaster="myToaster">
 *   <template #default="{ toast }">
 *     <ToastRoot>
 *       <ToastTitle>{{ toast.meta?.emoji }} {{ toast.title }}</ToastTitle>
 *       <ToastClose />
 *     </ToastRoot>
 *   </template>
 * </Toaster>
 * ```
 */
export const Toaster = defineComponent({
  name: "KimakToasterSugar",
  inheritAttrs: false,
  props: {
    toaster: Object as PropType<ToasterStore | undefined>,
    container: {
      type: Object as PropType<HTMLElement | null>,
      default: null,
    },
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        ToasterRegion,
        {
          ...attrs,
          toaster: props.toaster ?? toaster,
          container: props.container,
          as: props.as,
        },
        slots,
      );
  },
});
