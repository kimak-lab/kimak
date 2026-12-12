<!--
  @component
  The field's control: an `<input>` by default, or another native element
  through `as` (`as="textarea"`, `as="select"` with `<option>` children). It
  takes the id the label points at, `aria-describedby`, `aria-invalid`, and
  native `disabled` / `required` / `readonly`. Its own `disabled`, `required`,
  and `readonly` win over the field's, and so does its own `id`: the label
  then points at it once the control has mounted.

  Kimak controls (Input, Textarea, Checkbox, …) join the field on their own;
  use this part for a native element.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useFieldContext } from "./context.js";
  import type { FieldControlProps } from "./types.js";

  let { children, as = "input", ...rest }: FieldControlProps = $props();
  const { getApi } = useFieldContext();
  const merged = $derived(
    mergeProps(
      getApi().getControlProps({
        disabled: rest.disabled ?? undefined,
        required: rest.required ?? undefined,
        readOnly: rest.readonly ?? undefined,
      }),
      rest,
    ),
  );
</script>

<!-- An `<input>` is void: giving it a content block makes Svelte warn. -->
{#if children}
  <svelte:element this={as} {...merged}>
    {@render children()}
  </svelte:element>
{:else}
  <svelte:element this={as} {...merged} />
{/if}
