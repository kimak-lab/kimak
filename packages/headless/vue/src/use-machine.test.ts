import { createService, type Service } from "@kimak/core";
import { mount } from "@vue/test-utils";
import { createSSRApp, defineComponent, h, nextTick, watchEffect, watchPostEffect } from "vue";
import { renderToString } from "vue/server-renderer";
import { describe, expect, it } from "vitest";
import { tracked, useMachine } from "./use-machine.js";
import { useTrackWhile } from "./use-track-while.js";

type CounterProps = { count: number };
type CounterEvent = { type: "INCREMENT" };

function createCounterMachine(props: CounterProps) {
  return createService<number, CounterProps, CounterEvent>({
    props,
    context: (initial) => initial.count,
    on: (context, event) => {
      switch (event.type) {
        case "INCREMENT":
          return context + 1;
        default: {
          const exhaustive: never = event.type;
          return exhaustive;
        }
      }
    },
  });
}

describe("useMachine", () => {
  it("updates props and re-renders on send", async () => {
    const holder: { service: Service<number, CounterProps, CounterEvent> | null } = {
      service: null,
    };

    const Counter = defineComponent({
      props: {
        count: {
          type: Number,
          required: true,
        },
      },
      setup(props) {
        holder.service = useMachine(createCounterMachine, () => ({ count: props.count }));
        return () => (holder.service ? tracked(holder.service).getSnapshot().context : 0);
      },
    });

    const wrapper = mount(Counter, { props: { count: 0 } });
    expect(wrapper.text()).toBe("0");

    holder.service?.send({ type: "INCREMENT" });
    await nextTick();
    expect(wrapper.text()).toBe("1");

    await wrapper.setProps({ count: 5 });
    expect(holder.service?.getSnapshot().props.count).toBe(5);
    expect(wrapper.text()).toBe("1");
  });

  describe("send before mount", () => {
    type CounterService = Service<number, CounterProps, CounterEvent>;
    type Seen = { service?: CounterService; contexts: number[] };

    /**
     * Sends once from setup and once from a child's first render (where a ref report during
     * hydration would come from), and records what the machine held at each point.
     */
    function createExample(seen: Seen) {
      const Child = defineComponent({
        setup() {
          let sent = false;
          return () => {
            if (!sent && seen.service) {
              sent = true;
              seen.service.send({ type: "INCREMENT" });
              seen.contexts.push(seen.service.getSnapshot().context);
            }
            return null;
          };
        },
      });
      return defineComponent({
        setup() {
          seen.service = useMachine(createCounterMachine, () => ({ count: 0 }));
          seen.service.send({ type: "INCREMENT" });
          seen.contexts.push(seen.service.getSnapshot().context);
          return () => h("div", [h(Child)]);
        },
      });
    }

    it("holds events until the component has mounted, then runs them in order", async () => {
      const seen: Seen = { contexts: [] };
      const wrapper = mount(createExample(seen));
      // Both events were sent while nothing had mounted, and neither had reached the machine.
      expect(seen.contexts).toEqual([0, 0]);
      expect(seen.service && seen.service.getSnapshot().context).toBe(2);
      wrapper.unmount();
    });

    it("sends straight through after mount", () => {
      const seen: Seen = { contexts: [] };
      const wrapper = mount(createExample(seen));
      seen.service?.send({ type: "INCREMENT" });
      expect(seen.service && seen.service.getSnapshot().context).toBe(3);
      wrapper.unmount();
    });

    it("does not hold events outside a component", () => {
      const service = useMachine(createCounterMachine, () => ({ count: 0 }));
      service.send({ type: "INCREMENT" });
      expect(service.getSnapshot().context).toBe(1);
    });

    it("does not hold events while rendering on the server", async () => {
      const seen: Seen = { contexts: [] };
      await renderToString(createSSRApp(createExample(seen)));
      // Nothing mounts on the server, so a held event would never run.
      expect(seen.contexts).toEqual([1, 2]);
    });
  });
  describe("reactivity", () => {
    type CounterService = Service<number, CounterProps, CounterEvent>;

    it("re-renders a component that reads through tracked(service)", async () => {
      let service: CounterService | undefined;
      let renders = 0;
      const Counter = defineComponent({
        setup() {
          service = useMachine(createCounterMachine, () => ({ count: 0 }));
          return () => {
            renders += 1;
            return String(tracked(service as CounterService).getSnapshot().context);
          };
        },
      });
      const wrapper = mount(Counter);
      expect(wrapper.text()).toBe("0");

      service?.send({ type: "INCREMENT" });
      await nextTick();
      expect(wrapper.text()).toBe("1");
      expect(renders).toBe(2);
    });

    it("does not re-render a component that reads service.getSnapshot() plainly", async () => {
      let service: CounterService | undefined;
      let renders = 0;
      const Counter = defineComponent({
        setup() {
          service = useMachine(createCounterMachine, () => ({ count: 0 }));
          return () => {
            renders += 1;
            return String((service as CounterService).getSnapshot().context);
          };
        },
      });
      const wrapper = mount(Counter);
      service?.send({ type: "INCREMENT" });
      await nextTick();
      expect(renders).toBe(1);
      expect(wrapper.text()).toBe("0");
    });

    it("does not subscribe an effect through a handler that reads the snapshot", async () => {
      let service: CounterService | undefined;
      let runs = 0;
      const Machine = defineComponent({
        setup() {
          service = useMachine(createCounterMachine, () => ({ count: 0 }));
          return () => null;
        },
      });
      const wrapper = mount(Machine);
      // A handler such as a focus listener runs inside whichever effect fires its event.
      const handler = () => service?.getSnapshot().context;
      const stop = watchEffect(() => {
        runs += 1;
        handler();
      });
      const stopPost = watchPostEffect(() => {
        handler();
      });
      service?.send({ type: "INCREMENT" });
      await nextTick();
      expect(runs).toBe(1);
      stop();
      stopPost();
      wrapper.unmount();
    });

    it("hands connect and track effects the same service object", async () => {
      let service: CounterService | undefined;
      let received: unknown;
      const Machine = defineComponent({
        setup() {
          service = useMachine(createCounterMachine, () => ({ count: 0 }));
          useTrackWhile(
            () => true,
            service,
            (given) => {
              received = given;
              return () => {};
            },
          );
          return () => null;
        },
      });
      const wrapper = mount(Machine);
      await nextTick();
      expect(tracked(service as CounterService)).toBe(service);
      expect(received).toBe(service);
      wrapper.unmount();
    });
  });
});
