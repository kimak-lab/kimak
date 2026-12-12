<!--
  @component
  A switch in one tag: the `role="switch"` button with its thumb inside, and
  the hidden native input that submits, resets, and validates with the form.
  Children become the thumb content, such as an icon; leave them out for a
  plain round thumb. Writes `size` as `data-size`. Supports `bind:checked`
  next to `onCheckedChange`. Inside a `Field` it is the field's control: the
  `FieldLabel` names it and the field's state reaches it.

  `Switch.Root` and `Switch.Thumb` are the headless parts, for a custom
  layout.

  ```svelte
  <Field orientation="horizontal">
    <Switch name="wifi" bind:checked={wifi} />
    <FieldLabel>Wi-Fi</FieldLabel>
  </Field>
  ```
-->
<script lang="ts">
  import {
    SwitchRoot,
    SwitchThumb,
    type SwitchRootProps,
    type SwitchThumbProps,
  } from "@kimak/headless-svelte/switch";
  import { switchAttrs, type SwitchSize } from "./switch-attrs.js";

  /** Props of `Switch`: the headless root props, the look props, and props for the thumb. */
  export interface SwitchProps extends SwitchRootProps {
    /**
     * The size of the track and the thumb, written as `data-size`. A
     * `data-size` attribute passed directly wins.
     * @default "md"
     */
    size?: SwitchSize;
    /** Props forwarded to the thumb `<span>`, such as a `class`. */
    thumbProps?: Omit<SwitchThumbProps, "children">;
  }

  let { checked = $bindable(), children, size, thumbProps = {}, ...props }: SwitchProps = $props();
  const look = $derived(switchAttrs({ size }));
</script>

<SwitchRoot bind:checked {...look} {...props}>
  <SwitchThumb {...thumbProps}>
    {@render children?.()}
  </SwitchThumb>
</SwitchRoot>
