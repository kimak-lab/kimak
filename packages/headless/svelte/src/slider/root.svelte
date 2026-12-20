<!--
  @component
  The slider. Renders the root `<div>`, runs the slider machine, and provides
  it to the parts inside (the track, the range, and the thumbs). After its
  children it renders one visually hidden `<input type="range">` per value,
  which submits and resets with the form. Supports `bind:value` next to
  `onValueChange`; props for the hidden inputs go through `hiddenInputProps`.

  Pressing anywhere on the root moves the closest thumb to the pointer,
  focuses it, and drags it until the pointer is released. The root updates
  when a drag starts and ends and when the number of values changes, not on
  every pointer move.

  Inside a `FieldRoot` it is the field's control: the field's label names every
  thumb, the field's description and error describe them, and it inherits
  `disabled`, `invalid`, and `readOnly` unless it sets them itself.

  ```svelte
  <SliderRoot bind:value>
    <SliderTrack><SliderRange /></SliderTrack>
    <SliderThumb aria-label="Volume" />
  </SliderRoot>
  ```
-->
<script lang="ts">
  import {
    bindFieldControl,
    connectSlider,
    createSliderMachine,
    getSliderIds,
    getSliderRange,
    machinePropKeys,
    selectSliderRootState,
    splitProps,
    trackSlider,
    type FieldControlLinkAttrs,
  } from "@kimak/core";
  import { sliderSpec } from "@kimak/spec";
  import { tick, untrack } from "svelte";
  import { useDirection } from "../direction.js";
  import { useFieldControl } from "../field/context.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { tracked, useMachine } from "../use-machine.svelte.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { provideSliderContext } from "./context.js";
  import type { SliderRootProps } from "./types.js";

  type BindableKey = "value" | "onValueChange";
  const SPEC_KEYS = machinePropKeys(sliderSpec);
  // `value` is `$bindable`, so it and its callback are destructured on their own.
  const MACHINE_KEYS = SPEC_KEYS.filter(
    (key): key is Exclude<(typeof SPEC_KEYS)[number], BindableKey> =>
      key !== "value" && key !== "onValueChange",
  );
  const NO_FIELD_ATTRS: FieldControlLinkAttrs = {};

  let {
    children,
    as = "div",
    value = $bindable(),
    onValueChange,
    hiddenInputProps,
    ...props
  }: SliderRootProps = $props();
  const split = $derived(splitProps(props, MACHINE_KEYS));

  // SSR-stable and unique per `idPrefix` (e.g. one Astro island per mount).
  const propsId = $props.id();
  const uid = `kimak-${propsId}`;
  const inheritedDir = useDirection();
  const getField = useFieldControl();
  // Bound before `id` falls back to the generated one, so the field can tell an explicit `id`
  // from a generated one. The root is a `<div>`: the label cannot use `for`, so the field's
  // label and description reach the thumbs through `aria-labelledby` and `aria-describedby`.
  const bound = $derived(
    bindFieldControl(getField(), split[0], { part: "root", labelable: false }),
  );
  const service = useMachine(createSliderMachine, () => ({
    ...bound.props,
    id: bound.props.id ?? uid,
    dir: bound.props.dir ?? inheritedDir(),
    value,
    onValueChange: (next: number[]) => {
      // Always written back, so `bind:value` also works on a variable that starts undefined.
      value = next;
      onValueChange?.(next);
    },
  }));
  const api = $derived.by(() => connectSlider(tracked(service), normalizeProps));

  // Primitives, so the object below changes only when the field's references do.
  const labelledBy = $derived(bound.attrs["aria-labelledby"]);
  const describedBy = $derived(bound.attrs["aria-describedby"]);
  const fieldAttrs = $derived<FieldControlLinkAttrs>(
    labelledBy || describedBy
      ? { "aria-labelledby": labelledBy, "aria-describedby": describedBy }
      : NO_FIELD_ATTRS,
  );
  provideSliderContext({ getApi: () => api, service, getFieldAttrs: () => fieldAttrs });

  // The root depends on two slices and nothing else: the flags and the count, and the part ids.
  // Neither holds the values, so a pointer move does not re-derive the root props.
  const getRootState = useSelector(service, selectSliderRootState);
  const getIds = useSelector(service, (snapshot) => getSliderIds(snapshot.props));
  const merged = $derived.by(() => {
    getRootState();
    getIds();
    // Core builds these props from those slices only, so reading the whole snapshot here,
    // without subscribing to it, cannot go stale.
    const rootProps = untrack(() => connectSlider(service, normalizeProps).getRootProps());
    return mergeProps(rootProps, split[1]);
  });

  // What a hidden input's attributes depend on besides its index. The inputs re-derive only when
  // one of these changes, never when a value does: the live value belongs to `trackSlider`, and
  // `defaultValue` is the initial value only.
  const getInputState = useSelector(service, (snapshot) => {
    const { name, form } = snapshot.props;
    const { min, max } = getSliderRange(snapshot.props);
    const { count, disabled } = selectSliderRootState(snapshot);
    return { name, form, min, max, count, disabled };
  });
  const indexes = $derived(Array.from({ length: getRootState().count }, (_, index) => index));

  function getInputProps(index: number) {
    getInputState();
    return untrack(() => connectSlider(service, normalizeProps).getHiddenInputProps({ index }));
  }

  // `trackSlider` looks the owning form up once, so a new `form` id restarts it. The hidden
  // inputs' attachments are not guaranteed to have run before this effect, so wait a tick before
  // it reads `service.refs`.
  const form = $derived(bound.props.form);
  $effect(() => {
    void form;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void tick().then(() => {
      if (!cancelled) stop = trackSlider(service);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
  <!-- Last children of the root, in value order. Static `<input>` tags (not `svelte:element`),
       so server rendering writes the initial value from `defaultValue`. -->
  {#each indexes as index (index)}
    {@const inputProps = mergeProps(
      getInputProps(index),
      typeof hiddenInputProps === "function" ? hiddenInputProps(index) : hiddenInputProps,
    )}
    <input {...inputProps} />
  {/each}
</svelte:element>
