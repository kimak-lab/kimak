<!--
  @component
  The region that shows the toasts of a toaster, moved into `container` (`body` by default):
  render it once, anywhere in the tree. Each toast shows its title, its description, its action
  button, and a close button, as it has them; the Tailwind recipe draws the mark of its type, the
  cross of the close button, and the spinner of a loading toast, so there is no icon dependency.
  Give it a `children` snippet to render the content of a toast yourself. Other attributes go to
  the viewport.

  It shows the default `toaster` unless you give it one. A toast created before the region
  mounted shows when it does, and nothing is rendered on the server.

  ```svelte
  <Toaster />

  <Toaster toaster={myToaster}>
    {#snippet children(toast)}
      <ToastRoot>
        <ToastTitle>{toast.meta?.emoji} {toast.title}</ToastTitle>
        <ToastClose />
      </ToastRoot>
    {/snippet}
  </Toaster>
  ```
-->
<script lang="ts">
  import {
    Toaster as ToasterRegion,
    type ToasterProps as ToasterRegionProps,
    type ToasterStore,
  } from "@kimak/headless-svelte/toast";
  import { toaster as defaultToaster } from "./toast.js";

  /** Props of the sugar `Toaster`: the headless region props, with an optional `toaster`. */
  export interface ToasterProps extends Omit<ToasterRegionProps, "toaster"> {
    /**
     * The toaster whose toasts this region shows. Pass your own, made with `createToaster()`, to
     * change the placement, the duration, or the number of toasts shown at once.
     *
     * @default toaster
     */
    toaster?: ToasterStore;
  }

  let { toaster = defaultToaster, ...props }: ToasterProps = $props();
</script>

<ToasterRegion {toaster} {...props} />
