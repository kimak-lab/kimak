---
"@kimak/spec": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
"@kimak/ui-vue": minor
"@kimak/ui-svelte": minor
---

Add Progress (React, Vue, and Svelte). Look-only: it has no machine and no headless layer.

- `@kimak/spec`: `progressSpec` and `progressAnatomy` (root, indicator), `progressSizes`, and `progressDataStates` (`indeterminate`, `loading`, `complete`). `progressAttrs()` computes everything the root carries: `role="progressbar"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `data-state`, `data-value`, `data-max`, `data-size`, and the `--kimak-progress-value` variable. `resolveProgress()` clamps the value to `0…max`; `null`, a missing value, a value that is not a finite number, or a `max` that is not a finite number greater than 0 make the bar indeterminate. `progressIndicatorAttrs()` writes the indicator's anatomy.
- `@kimak/tailwind`: progress recipe. A full-width pill track in the muted color, a primary indicator that fills `--kimak-progress-value` from the start side (so it mirrors in right-to-left), `data-size` thickness (`sm`, `md`), a width transition and a sliding indeterminate segment only without a reduced-motion preference, and a static partial fill with it.
- `@kimak/ui-react`: `Progress` (`value`, `max`, `size`, `render`, host attributes), which renders the indicator inside the root and works from a React Server Component. Pass `aria-label` or `aria-labelledby`; pass `aria-valuetext` when a percentage is not the right wording.
- `@kimak/ui-vue`: `Progress`, with the same props (`as` instead of `render`).
- `@kimak/ui-svelte`: `Progress`, with the same props (`as` instead of `render`).
