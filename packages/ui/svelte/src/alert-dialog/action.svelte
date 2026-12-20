<!--
  @component
  The button that confirms the decision, in the Button look (default variant).
  A click closes the alert dialog and runs your `onclick`. Pass
  `variant="destructive"` for an action that deletes something.

  The part keeps its own `data-scope` and `data-slot`; the recipe gives it the
  Button look, and `variant` and `size` write `data-variant` and `data-size`.
  Nothing is written when they are omitted.
-->
<script lang="ts">
  import {
    AlertDialogAction as AlertDialogActionPart,
    type AlertDialogActionProps as HeadlessActionProps,
  } from "@kimak/headless-svelte/alert-dialog";
  import {
    alertDialogActionAttrs,
    type ButtonSize,
    type ButtonVariant,
  } from "./alert-dialog-attrs.js";

  /** Props of the sugar `AlertDialogAction`: the headless action props plus the button look props. */
  export interface AlertDialogActionProps extends HeadlessActionProps {
    /**
     * The button look, written as `data-variant`. A `data-variant` attribute passed directly wins.
     * Omit it for the default look.
     * @default "default"
     */
    variant?: ButtonVariant;
    /**
     * The button size, written as `data-size`. A `data-size` attribute passed directly wins.
     * @default "md"
     */
    size?: ButtonSize;
  }

  let { variant, size, ...props }: AlertDialogActionProps = $props();
</script>

<!-- `children` stays in `props`, so an empty button reaches the part without a snippet. -->
<AlertDialogActionPart {...alertDialogActionAttrs({ variant, size })} {...props} />
