import { act, render, screen } from "@testing-library/react";
import { Profiler } from "react";
import { describe, expect, it } from "vitest";
import { createService, type Service } from "@kimak/core";
import { useSelector, useSnapshot } from "./index.js";

interface CounterContext {
  counts: Record<"a" | "b", number>;
}
type CounterEvent = { type: "INCREMENT"; key: "a" | "b" };
type CounterService = Service<CounterContext, object, CounterEvent>;

/** A minimal machine with two independent counters, standing in for a list of items. */
function createCounterMachine(): CounterService {
  return createService<CounterContext, object, CounterEvent>({
    props: {},
    context: () => ({ counts: { a: 0, b: 0 } }),
    on: (context, event) => ({
      counts: { ...context.counts, [event.key]: context.counts[event.key] + 1 },
    }),
  });
}

function Count({ service, name }: { service: CounterService; name: "a" | "b" }) {
  // Returns a fresh object on every call: the default shallow comparison keeps it stable.
  const slice = useSelector(service, (snapshot) => ({ value: snapshot.context.counts[name] }));
  return <span data-testid={name}>{slice.value}</span>;
}

function Whole({ service }: { service: CounterService }) {
  const snapshot = useSnapshot(service);
  return <span data-testid="whole">{snapshot.context.counts.a + snapshot.context.counts.b}</span>;
}

function renderCounters(service: CounterService) {
  const commits: string[] = [];
  const onRender = (id: string) => commits.push(id);
  render(
    <>
      <Profiler id="a" onRender={onRender}>
        <Count service={service} name="a" />
      </Profiler>
      <Profiler id="b" onRender={onRender}>
        <Count service={service} name="b" />
      </Profiler>
      <Profiler id="whole" onRender={onRender}>
        <Whole service={service} />
      </Profiler>
    </>,
  );
  commits.length = 0;
  return commits;
}

describe("useSelector", () => {
  it("re-renders only the consumer whose slice changed", () => {
    const service = createCounterMachine();
    const commits = renderCounters(service);

    act(() => service.send({ type: "INCREMENT", key: "a" }));
    expect(screen.getByTestId("a")).toHaveTextContent("1");
    expect(screen.getByTestId("b")).toHaveTextContent("0");
    expect(commits.sort()).toEqual(["a", "whole"]);

    commits.length = 0;
    act(() => service.send({ type: "INCREMENT", key: "b" }));
    expect(screen.getByTestId("b")).toHaveTextContent("1");
    expect(commits.sort()).toEqual(["b", "whole"]);
  });

  it("uses a custom equality function when one is given", () => {
    const service = createCounterMachine();
    const commits: string[] = [];
    function Parity() {
      const parity = useSelector(
        service,
        (snapshot) => snapshot.context.counts.a,
        (previous, next) => previous % 2 === next % 2,
      );
      return <span data-testid="parity">{parity % 2 === 0 ? "even" : "odd"}</span>;
    }
    render(
      <Profiler id="parity" onRender={(id) => commits.push(id)}>
        <Parity />
      </Profiler>,
    );
    commits.length = 0;

    act(() => service.send({ type: "INCREMENT", key: "a" }));
    expect(screen.getByTestId("parity")).toHaveTextContent("odd");
    act(() => service.send({ type: "INCREMENT", key: "b" }));
    expect(commits).toEqual(["parity"]);
  });
});
