import { mount } from "@vue/test-utils";
import { defineComponent, h, inject, nextTick, provide, type InjectionKey } from "vue";
import { describe, expect, it } from "vitest";
import {
  createListMachine,
  selectListItemState,
  type ListService,
} from "./__fixtures__/list-machine.js";
import { untracked, useMachine } from "./use-machine.js";
import { useSelector } from "./use-selector.js";

const ListKey: InjectionKey<ListService> = Symbol("list");
const ITEMS = ["a", "b", "c"] as const;

function setup() {
  const renders: Record<string, number> = { root: 0, a: 0, b: 0, c: 0 };
  let service: ListService | undefined;

  const ListItem = defineComponent({
    props: { value: { type: String, required: true } },
    setup(props) {
      const list = inject(ListKey);
      if (!list) throw new Error("ListItem outside ListRoot");
      const state = useSelector(list, (snapshot) => selectListItemState(snapshot, props.value));
      return () => {
        renders[props.value] = (renders[props.value] ?? 0) + 1;
        // Reading the untracked snapshot in render must not subscribe the item.
        const { touches } = untracked(list).getSnapshot().context;
        return h("li", {
          "data-value": props.value,
          "data-touches": touches,
          "data-highlighted": state.value.highlighted ? "" : undefined,
        });
      };
    },
  });

  const ListRoot = defineComponent({
    setup(_props, { slots }) {
      service = useMachine(createListMachine, () => ({ defaultHighlighted: "a" }));
      provide(ListKey, service);
      return () => {
        renders.root = (renders.root ?? 0) + 1;
        return h("ul", slots.default?.());
      };
    },
  });

  const wrapper = mount(
    defineComponent({
      setup: () => () => h(ListRoot, null, () => ITEMS.map((value) => h(ListItem, { value }))),
    }),
  );

  const reset = () => {
    for (const key of Object.keys(renders)) renders[key] = 0;
  };
  const send = (event: Parameters<ListService["send"]>[0]) => service?.send(event);
  return { wrapper, renders, reset, send };
}

describe("useSelector", () => {
  it("re-renders only the items whose slice changed", async () => {
    const { wrapper, renders, reset, send } = setup();
    expect(wrapper.get('[data-value="a"]').attributes()).toHaveProperty("data-highlighted");
    reset();

    send({ type: "HIGHLIGHT", value: "b" });
    await nextTick();

    expect(renders).toEqual({ root: 0, a: 1, b: 1, c: 0 });
    expect(wrapper.get('[data-value="a"]').attributes()).not.toHaveProperty("data-highlighted");
    expect(wrapper.get('[data-value="b"]').attributes()).toHaveProperty("data-highlighted");
  });

  it("skips the re-render when the new slice is shallowly equal", async () => {
    const { renders, reset, send } = setup();
    reset();

    send({ type: "TOUCH" });
    await nextTick();

    expect(renders).toEqual({ root: 0, a: 0, b: 0, c: 0 });
  });
});
