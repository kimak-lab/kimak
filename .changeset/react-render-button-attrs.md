---
"@kimak/headless-react": patch
---

Drop the native button attributes when a button part is rendered as another element.

- `@kimak/headless-react`: `<TooltipTrigger render={<span tabIndex={0} />}>` rendered `<span type="button">`. Every part that renders a `<button>` by default (through `Primitive.button` and `useRender`) now omits `type`, `name`, `value`, `form`, and `disabled` when `render` is an element whose `type` is a tag name other than `"button"`, as Vue and Svelte already do. The part's own attributes are dropped before the merge, so attributes the element sets itself stay. A `render` function is handled as before (only an `<a>` result), and an element with a component type cannot be inspected, so it gets the props as they are.
