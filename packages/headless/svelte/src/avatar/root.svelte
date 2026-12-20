<!--
  @component
  The avatar root. Renders the `<span>`, runs the avatar machine, and provides it to the
  parts. Its `data-state` follows the loading status of the image (`idle`, `loading`,
  `loaded`, `error`). The root's `id` is the component `id`.

  ```svelte
  <AvatarRoot>
    <AvatarImage src="/jane.png" alt="Jane Doe" />
    <AvatarFallback>JD</AvatarFallback>
  </AvatarRoot>
  ```
-->
<script lang="ts">
  import { connectAvatar, createAvatarMachine, machinePropKeys, splitProps } from "@kimak/core";
  import { avatarSpec } from "@kimak/spec";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { provideAvatarContext } from "./context.js";
  import type { AvatarRootProps } from "./types.js";

  const MACHINE_KEYS = machinePropKeys(avatarSpec);

  let { children, as = "span", ...props }: AvatarRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const service = useMachine(createAvatarMachine, () => ({
    ...split[0],
    id: split[0].id ?? uid,
  }));
  const api = $derived.by(() => connectAvatar(tracked(service), normalizeProps));
  provideAvatarContext({ getApi: () => api, service });

  const merged = $derived(mergeProps(api.getRootProps(), split[1]));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
