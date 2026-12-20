<script lang="ts">
  import { Slider } from "@kimak/ui-svelte";

  const currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  function formatPrice(value: number) {
    return currency.format(value);
  }

  let value = $state([300]);
</script>

<div class="grid w-full max-w-sm gap-3">
  <p class="text-sm font-medium">Budget: {formatPrice(value[0] ?? 0)}</p>
  <Slider
    aria-label="Budget"
    min={0}
    max={1000}
    step={50}
    bind:value
    getAriaValueText={formatPrice}
  />
</div>
