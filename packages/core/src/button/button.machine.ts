import { createService, type Service } from "../machine.js";
import type { ButtonContext, ButtonEvent, ButtonProps } from "./button.types.js";

/** A running button machine. */
export type ButtonService = Service<ButtonContext, ButtonProps, ButtonEvent>;

/** Creates the button machine: it gates `onPress` while disabled or loading. */
export function createButtonMachine(props: ButtonProps): ButtonService {
  return createService<ButtonContext, ButtonProps, ButtonEvent>({
    props,
    context: () => ({}),
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "PRESS": {
          if (currentProps.disabled || currentProps.loading) return context;
          currentProps.onPress?.();
          return context;
        }
        default: {
          const exhaustive: never = event.type;
          return exhaustive;
        }
      }
    },
  });
}
