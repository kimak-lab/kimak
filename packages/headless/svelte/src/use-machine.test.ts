import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import type { Service } from "@kimak/core";
import { describe, expect, it, vi } from "vitest";
import CounterProbe from "./__fixtures__/counter-probe.svelte";
import ListenerProbe from "./__fixtures__/listener-probe.svelte";
import TrackedProbe from "./__fixtures__/tracked-probe.svelte";
import type { CounterEvent, CounterProps } from "./__fixtures__/counter-machine.js";
import { tracked } from "./use-machine.svelte.js";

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

describe("tracked", () => {
  const increment = () => screen.getByRole("button", { name: "Increment" });

  it("makes a $derived follow the machine", async () => {
    const user = userEvent.setup();
    const onCompute = vi.fn();
    render(TrackedProbe, { follow: true, onCompute });
    expect(screen.getByTestId("count")).toHaveTextContent("0");
    await user.click(increment());
    expect(screen.getByTestId("count")).toHaveTextContent("1");
    expect(onCompute).toHaveBeenCalledTimes(2);
  });

  it("is not followed by a $derived that reads the snapshot plainly", async () => {
    const user = userEvent.setup();
    const onCompute = vi.fn();
    render(TrackedProbe, { follow: false, onCompute });
    await user.click(increment());
    expect(screen.getByTestId("count")).toHaveTextContent("0");
    expect(onCompute).toHaveBeenCalledTimes(1);
  });

  it("returns the same service, so connect and an effect see one object", () => {
    let service: CounterService | undefined;
    render(TrackedProbe, { follow: true, onService: (next: CounterService) => (service = next) });
    expect(tracked(service!)).toBe(service);
  });

  it("returns a service that did not come from useMachine as is", () => {
    const stranger = { getSnapshot: () => 1 };
    expect(tracked(stranger)).toBe(stranger);
  });

  it("does not make an effect that fires a snapshot-reading document listener depend on the machine", async () => {
    const user = userEvent.setup();
    const onRun = vi.fn();
    const onRead = vi.fn();
    render(ListenerProbe, { follow: false, onRun, onRead });
    // The effect focused the input, and the listener ran inside it.
    expect(onRead).toHaveBeenCalledTimes(1);
    expect(onRun).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Increment" }));
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it("would re-run that effect if the listener read the snapshot through tracked()", async () => {
    const user = userEvent.setup();
    const onRun = vi.fn();
    render(ListenerProbe, { follow: true, onRun, onRead: vi.fn() });
    expect(onRun).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Increment" }));
    expect(onRun).toHaveBeenCalledTimes(2);
  });
});
