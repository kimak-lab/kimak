import { createService, type Service } from "../machine.js";
import { getFieldIds } from "./field.control.js";
import type { FieldContext, FieldEvent, FieldProps } from "./field.types.js";

/** A running field machine. */
export type FieldService = Service<FieldContext, FieldProps, FieldEvent>;

/**
 * Creates the field machine. It holds no form state of its own: `disabled`, `invalid`,
 * `required`, and `readOnly` are props, and the context only records which optional parts
 * (label, description, error) are in the DOM and the id the mounted control carries.
 */
export function createFieldMachine(props: FieldProps): FieldService {
  return createService<FieldContext, FieldProps, FieldEvent>({
    props,
    context: () => ({
      rendered: { label: false, description: false, error: false },
      controlId: undefined,
    }),
    on: (context, event, meta) => {
      switch (event.type) {
        case "PART_RENDERED": {
          if (context.rendered[event.part] === event.rendered) return context;
          return { ...context, rendered: { ...context.rendered, [event.part]: event.rendered } };
        }
        case "CONTROL_ID": {
          // Only an id of the control's own is recorded. The generated one is what the label
          // already points at, so the common case changes nothing and notifies no one.
          const id =
            event.id && event.id !== getFieldIds(meta.props).control ? event.id : undefined;
          if (id === context.controlId) return context;
          return { ...context, controlId: id };
        }
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
