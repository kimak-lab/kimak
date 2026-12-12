<script lang="ts">
  import { Checkbox, Label } from "@kimak/ui-svelte";

  const CHANNELS = ["Email", "SMS", "Push"];

  let selected = $state<string[]>(["Email"]);

  const all = $derived(
    selected.length === CHANNELS.length ? true : selected.length > 0 ? "indeterminate" : false,
  );

  function select(channel: string, checked: boolean) {
    selected = checked ? [...selected, channel] : selected.filter((item) => item !== channel);
  }
</script>

<div class="grid gap-3">
  <Label>
    <Checkbox bind:checked={() => all, (next) => (selected = next === true ? [...CHANNELS] : [])} />
    All channels
  </Label>
  {#each CHANNELS as channel (channel)}
    <Label class="ps-6">
      <Checkbox
        name="channels"
        value={channel.toLowerCase()}
        bind:checked={() => selected.includes(channel), (next) => select(channel, next === true)}
      />
      {channel}
    </Label>
  {/each}
</div>
