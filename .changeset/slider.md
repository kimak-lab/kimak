---
"@kimak/spec": minor
"@kimak/core": minor
"@kimak/headless-react": minor
"@kimak/headless-vue": minor
"@kimak/headless-svelte": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
"@kimak/ui-vue": minor
"@kimak/ui-svelte": minor
---

Add Slider: a control that picks one number, or a range with several thumbs, by dragging or with the keyboard, in React, Vue, and Svelte.

- `@kimak/spec`: `sliderSpec` and `sliderAnatomy` (root, track, range, thumb, hiddenInput). The value is always a `number[]` with one entry per thumb, controlled through `value` / `defaultValue` / `onValueChange`, plus `onValueCommit` when the user finishes a change.
- `@kimak/core`: `createSliderMachine`, `connectSlider`, and `trackSlider`. Every thumb is a `role="slider"` `<span>` and a tab stop. Arrow keys, Page Up, Page Down, Home, and End move the focused thumb (Arrow Left and Arrow Right mirror in right-to-left text), and pressing the track moves the closest thumb and drags it through `trackPointerDrag`, batched per animation frame. Thumbs never cross, and `minStepsBetweenThumbs` keeps them apart. Positions are inline styles in percent, so the slider renders on the server. One visually hidden `<input type="range">` per thumb submits and resets with a form (`name`, or `name[]` with several thumbs), reports user changes as native `input` and `change` events, and is left out of the form while disabled. It joins a Field through `bindFieldControl`, and each thumb takes the field's label and description.
- `@kimak/headless-react`: `SliderRoot` (renders the hidden inputs after its children; `hiddenInputProps` reaches them), `SliderTrack`, `SliderRange`, `SliderThumb`, and `useSlider()`. Each thumb subscribes to its own slice, so dragging one thumb does not re-render the others.
- `@kimak/headless-vue`: `SliderRoot` (renders the hidden inputs after its content; `hiddenInputProps` reaches them, `v-model:value` next to `onValueChange`), `SliderTrack`, `SliderRange`, `SliderThumb`, and `useSlider()`. Each thumb subscribes to its own slice, so dragging one thumb does not re-render the others.
- `@kimak/tailwind`: `slider` recipe in the shadcn/ui look, in both orientations, with focus, invalid, read-only, and disabled states.
- `@kimak/ui-react`: `Slider`, the one-tag form: `<Slider defaultValue={[50]} />` renders the track, the range, one thumb per value, and the hidden inputs.
- `@kimak/ui-vue`: `Slider`, the one-tag form: `<Slider :default-value="[50]" />` renders the track, the range, one thumb per value, and the hidden inputs. Supports `v-model:value`.
- `@kimak/headless-svelte`: `SliderRoot` (renders the hidden inputs after its children; `hiddenInputProps` reaches them, `bind:value` next to `onValueChange`), `SliderTrack`, `SliderRange`, `SliderThumb`, and `useSlider()`. Each thumb subscribes to its own slice, so dragging one thumb does not update the others.
- `@kimak/ui-svelte`: `Slider`, the one-tag form: `<Slider defaultValue={[50]} />` renders the track, the range, one thumb per value, and the hidden inputs. Supports `bind:value`.
