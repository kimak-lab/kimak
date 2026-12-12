import { render } from "@testing-library/svelte";
import type { Service } from "@kimak/core";
import { describe, expect, it } from "vitest";
import CounterProbe from "./__fixtures__/counter-probe.svelte";
import type { CounterEvent, CounterProps } from "./__fixtures__/counter-machine.js";

type CounterService = Service<number, CounterProps, CounterEvent>;

describe("useMachine", () => {
  it("updates when the machine sends", async () => {
    const view = render(CounterProbe, { count: 0 });
    expect(view.getByTestId("count")).toHaveTextContent("0");

    await view.getByTestId("increment").click();
    expect(view.getByTestId("count")).toHaveTextContent("1");
  });

  it("passes changed props to the service", async () => {
    const view = render(CounterProbe, { count: 0 });
    expect(view.getByTestId("prop")).toHaveTextContent("0");

    await view.rerender({ count: 5 });
    expect(view.getByTestId("prop")).toHaveTextContent("5");
  });

  it("does not replace the props when the snapshot is read", () => {
    let service: CounterService | undefined;
    render(CounterProbe, { count: 0, onService: (next: CounterService) => (service = next) });
    const first = service!.getSnapshot();
    expect(service!.getSnapshot()).toBe(first);
    expect(service!.getSnapshot().props).toBe(first.props);
  });
});
