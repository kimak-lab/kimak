---
"@kimak/spec": minor
"@kimak/core": minor
"@kimak/headless-react": minor
"@kimak/tailwind": minor
"@kimak/ui-react": minor
"@kimak/headless-vue": minor
"@kimak/ui-vue": minor
"@kimak/headless-svelte": minor
"@kimak/ui-svelte": minor
---

Add Field, the foundation of the form family, with Label, Input, and Textarea, in React, Vue, and Svelte.

- `@kimak/spec`: `fieldSpec` and `fieldAnatomy` (root, label, control, description, error, content), `fieldAttrs()` with the `orientation` look. Look-only `labelSpec`, `inputSpec` (`size`: `sm` | `md` | `lg`), and `textareaSpec`, with `labelAttrs()`, `inputAttrs()`, and `textareaAttrs()`.
- `@kimak/core`: `createFieldMachine` and `connectField`. The label points at the control, the control is described by the rendered description and, while invalid, the `role="alert"` error, and every part carries `data-invalid`, `data-disabled`, `data-required`, and `data-readonly`. Controls join a field through `createFieldControlSelector` (the binding value), `bindFieldControl` (controls with a machine), and `getFieldControlAttrs` (native elements). The label points at the id the control was given (`<Input id="email" />`, `<Checkbox id="terms" />`), else at the field's control id; an explicit `for` on the label wins. `getContentProps()` serves the content part.
- `@kimak/headless-react`: compound `Field` parts (including `FieldContent`, the column that groups the label, the description, and the error beside a control in a horizontal field), `useField()`, and `useFieldControl()`, which returns the binding inside a field and `null` outside.
- `@kimak/tailwind`: `field`, `label`, `input`, and `textarea` recipes. The field's content column takes the free space and aligns a horizontal field's control with the first line of text. Field labels share the Label look; Input sizes match the Button heights; Textarea grows with `field-sizing: content`.
- `@kimak/ui-react`: `Field` (with `orientation`), `FieldLabel`, `FieldContent`, `FieldControl`, `FieldDescription`, `FieldError`, `Label` (Server Component), and `Input` and `Textarea`, which wire themselves inside a `Field`.
- `@kimak/headless-vue`: compound `Field` parts (`as` composition, including `FieldContent`), `useField()`, and `useFieldControl()`, which returns a getter for the binding inside a field and a getter for `null` outside. `FieldRoot` accepts the native `readonly` next to `readOnly`.
- `@kimak/ui-vue`: `Field` (with `orientation`), `FieldLabel`, `FieldContent`, `FieldControl`, `FieldDescription`, `FieldError`, `Label`, and `Input` and `Textarea`, which wire themselves inside a `Field` and support `v-model` (with `.trim` and `.number`).
- `@kimak/headless-svelte`: compound `Field` parts (`as` composition, including `FieldContent`), `useField()`, and `useFieldControl()`, which returns a getter for the binding inside a field and a getter for `null` outside.
- `@kimak/ui-svelte`: `Field` (with `orientation`), `FieldLabel`, `FieldContent`, `FieldControl`, `FieldDescription`, `FieldError`, `Label`, and `Input` and `Textarea`, which wire themselves inside a `Field` and support `bind:value`.
