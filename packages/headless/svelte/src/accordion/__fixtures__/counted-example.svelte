<!-- Four items, each part with a probe that reports every time it derives its props again. The
     root has none: its consumer props are copied once by `splitProps`, so a probe on it would not
     see the root derive its props (the test counts those through `normalizeProps`). -->
<script lang="ts">
  import {
    AccordionBody,
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";

  let {
    onCompute,
    multiple = false,
    bound = false,
  }: {
    onCompute: (part: string) => void;
    multiple?: boolean;
    bound?: boolean;
  } = $props();

  const values = ["a", "b", "c", "d"];
  let value = $state<string[]>(["a"]);

  // A part reads every consumer prop when it merges them into its part props, so this getter runs
  // once per derivation of that part's props, and at no other time.
  const probe = (part: string) => ({
    get "data-probe"() {
      onCompute(part);
      return undefined;
    },
  });
  const probes = Object.fromEntries(
    values
      .flatMap((item) =>
        ["item", "header", "trigger", "content", "body"].map((slot) => `${slot}:${item}`),
      )
      .map((part) => [part, probe(part)]),
  );
</script>

{#snippet items()}
  {#each values as item (item)}
    <AccordionItem value={item} {...probes[`item:${item}`]}>
      <AccordionHeader {...probes[`header:${item}`]}>
        <AccordionTrigger {...probes[`trigger:${item}`]}>{item}</AccordionTrigger>
      </AccordionHeader>
      <AccordionContent {...probes[`content:${item}`]}>
        <AccordionBody {...probes[`body:${item}`]}>{item} panel</AccordionBody>
      </AccordionContent>
    </AccordionItem>
  {/each}
{/snippet}

{#if bound}
  <AccordionRoot {multiple} bind:value>{@render items()}</AccordionRoot>
{:else}
  <AccordionRoot {multiple} defaultValue={["a"]}>{@render items()}</AccordionRoot>
{/if}
