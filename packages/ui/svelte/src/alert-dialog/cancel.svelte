<!--
  @component
  The button that dismisses the alert dialog without acting, in the Button look
  (outline variant). It takes focus when the alert dialog opens.

  The part keeps its own `data-scope` and `data-slot`; the recipe gives it the
  Button look, and `variant` and `size` write `data-variant` and `data-size`.
  Nothing is written when they are omitted.
-->
<script lang="ts">
  import {
    AlertDialogCancel as AlertDialogCancelPart,
    type AlertDialogCancelProps as HeadlessCancelProps,
  } from "@kimak/headless-svelte/alert-dialog";
  import {
    alertDialogCancelAttrs,
    type ButtonSize,
    type ButtonVariant,
  } from "./alert-dialog-attrs.js";

  /** Props of the sugar `AlertDialogCancel`: the headless cancel props plus the button look props. */
  export interface AlertDialogCancelProps extends HeadlessCancelProps {
    /**
     * The button look, written as `data-variant`. A `data-variant` attribute passed directly wins.
     * Omit it for the outline look.
     * @default "outline"
     */
    variant?: ButtonVariant;
    /**
     * The button size, written as `data-size`. A `data-size` attribute passed directly wins.
     * @default "md"
     */
    size?: ButtonSize;
  }

  let { variant, size, ...props }: AlertDialogCancelProps = $props();
</script>

<!-- `children` stays in `props`, so an empty button reaches the part without a snippet. -->
<AlertDialogCancelPart {...alertDialogCancelAttrs({ variant, size })} {...props} />
