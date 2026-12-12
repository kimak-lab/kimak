import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { defineComponent, h, nextTick, ref, type Ref } from "vue";
import { SlotBoundary } from "./slot-boundary.js";

/**
 * An owner that re-renders on its own state (`count`) and renders its default slot either
 * itself or through the boundary, with a child that has slot content of its own: the case in
 * which Vue force-updates the child whenever its vnode is recreated.
 */
function mountOwner(options: { boundary: boolean }) {
  const count = ref(0);
  const label: Ref<string> = ref("a");
  const childRenders: string[] = [];

  const Child = defineComponent({
    setup(_, { slots }) {
      return () => {
        childRenders.push("child");
        return h("span", slots.default?.());
      };
    },
  });
  const Owner = defineComponent({
    setup(_, { slots }) {
      return () =>
        h("div", { "data-count": count.value }, [
          options.boundary && slots.default
            ? h(SlotBoundary, { content: slots.default })
            : slots.default?.(),
        ]);
    },
  });
  const wrapper = mount(
    defineComponent({
      setup() {
        return () =>
          h(Owner, null, { default: () => h(Child, null, { default: () => label.value }) });
      },
    }),
  );
  return { wrapper, count, label, childRenders };
}

describe("SlotBoundary", () => {
  it("renders the slot content", () => {
    const { wrapper } = mountOwner({ boundary: true });
    expect(wrapper.find("span").text()).toBe("a");
  });

  it("does not re-render the slot's components when only the owner re-renders", async () => {
    const { wrapper, count, childRenders } = mountOwner({ boundary: true });
    expect(childRenders).toHaveLength(1);
    count.value += 1;
    await nextTick();
    expect(wrapper.find("div").attributes("data-count")).toBe("1");
    expect(childRenders).toHaveLength(1);
  });

  it("guards against what happens without it: the child re-renders with the owner", async () => {
    const { count, childRenders } = mountOwner({ boundary: false });
    count.value += 1;
    await nextTick();
    expect(childRenders).toHaveLength(2);
  });

  it("re-runs the slot when a value the slot reads changes", async () => {
    const { wrapper, label } = mountOwner({ boundary: true });
    label.value = "b";
    await nextTick();
    expect(wrapper.find("span").text()).toBe("b");
  });
});
