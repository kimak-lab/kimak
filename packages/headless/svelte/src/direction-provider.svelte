<!--
  @component
  Sets the text direction (`ltr` or `rtl`) for every Kimak component below it.
  A component's own `dir` prop wins over the provider. Changing `dir` after
  mount updates the components below.

  ```svelte
  <DirectionProvider dir="rtl">
    <Button.Root>حفظ</Button.Root>
  </DirectionProvider>
  ```
-->
<script lang="ts">
  import { provideDirection, type DirectionProviderProps } from "./direction.js";

  let { dir, children }: DirectionProviderProps = $props();
  provideDirection(() => dir);
</script>

{@render children?.()}
