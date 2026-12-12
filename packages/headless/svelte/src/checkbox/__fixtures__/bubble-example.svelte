<script lang="ts">
  import FormExample from "./form-example.svelte";

  let { onClick }: { onClick: (event: MouseEvent) => void } = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div onclick={onClick}>
  <FormExample />
</div>
