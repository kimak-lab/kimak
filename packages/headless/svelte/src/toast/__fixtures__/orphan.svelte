<script lang="ts">
  import { ToastRoot, ToastTitle } from "../index.js";

  let { part }: { part: "root" | "title" } = $props();
</script>

{#if part === "root"}
  <ToastRoot />
{:else}
  <ToastTitle />
{/if}
