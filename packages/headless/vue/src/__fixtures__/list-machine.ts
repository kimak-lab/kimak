import { createService, type Service, type Snapshot } from "@kimak/core";

// A minimal list machine with a highlight, shaped like the collection
// components (Tabs, Select, Menu), to test `useSelector` without them.

export interface ListProps {
  defaultHighlighted?: string;
}

export interface ListContext {
  highlighted: string | null;
  /** Changes on `TOUCH` only, so a test can change the snapshot without moving the highlight. */
  touches: number;
}

export type ListEvent = { type: "HIGHLIGHT"; value: string } | { type: "TOUCH" };

export type ListService = Service<ListContext, ListProps, ListEvent>;

export function createListMachine(props: ListProps): ListService {
  return createService<ListContext, ListProps, ListEvent>({
    props,
    context: (initial) => ({ highlighted: initial.defaultHighlighted ?? null, touches: 0 }),
    on: (context, event) => {
      switch (event.type) {
        case "HIGHLIGHT":
          return context.highlighted === event.value
            ? context
            : { ...context, highlighted: event.value };
        case "TOUCH":
          return { ...context, touches: context.touches + 1 };
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}

export function selectListItemState(
  snapshot: Snapshot<ListContext, ListProps>,
  value: string,
): { highlighted: boolean } {
  return { highlighted: snapshot.context.highlighted === value };
}
