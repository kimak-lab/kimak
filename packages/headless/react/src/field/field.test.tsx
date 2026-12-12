import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { memo, Profiler, useId, useState, type ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  bindFieldControl,
  createIds,
  createService,
  dataIf,
  splitProps,
  type FieldControlMachineProps,
  type Service,
} from "@kimak/core";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { useSnapshot } from "../use-snapshot.js";
import {
  Field,
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldRoot,
  useField,
  useFieldControl,
  type FieldErrorProps,
  type FieldRootProps,
} from "./index.js";

// A test-only control with its own machine and a `<button>` root, built the way Checkbox,
// Switch, and the other form controls join a field: `useFieldControl()` + `bindFieldControl()`.
type FakeMachineProps = FieldControlMachineProps<"root">;
type FakeService = Service<object, FakeMachineProps, { type: "NOOP" }>;
const FAKE_MACHINE_KEYS = ["id", "ids", "disabled", "invalid", "required", "readOnly"] as const;

function createFakeMachine(props: FakeMachineProps): FakeService {
  return createService({ props, context: () => ({}), on: (context) => context });
}

/** What the control's own `connect()` would emit: its ARIA and state from its machine props. */
function getFakeRootProps(service: FakeService) {
  const { props } = service.getSnapshot();
  const ids = { ...createIds(props.id ?? "fake", ["root"] as const), ...props.ids };
  return {
    id: ids.root,
    "aria-invalid": props.invalid || undefined,
    "aria-required": props.required || undefined,
    "aria-readonly": props.readOnly || undefined,
    "data-invalid": dataIf(props.invalid),
    "data-disabled": dataIf(props.disabled),
  };
}

type FakeControlProps = FakeMachineProps &
  Omit<ComponentProps<"button">, "id"> & {
    /** Renders a `div` with `role="radiogroup"`, which `<label for>` cannot label. */
    labelable?: boolean;
    onRender?: () => void;
  };

function FakeControl({ labelable = true, onRender, ...props }: FakeControlProps) {
  onRender?.();
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, FAKE_MACHINE_KEYS);
  // The two lines every control adds to join a field:
  const field = useFieldControl();
  const bound = bindFieldControl(field, machineProps, { part: "root", labelable });
  const service = useMachine(createFakeMachine, { ...bound.props, id: bound.props.id ?? reactId });
  useSnapshot(service);
  const rootProps = useMergedProps(getFakeRootProps(service), hostProps, bound.attrs);
  if (!labelable) return <Primitive.div role="radiogroup" {...rootProps} />;
  const disabled = service.getSnapshot().props.disabled;
  return (
    <Primitive.button
      type="button"
      role="checkbox"
      aria-checked={false}
      disabled={disabled}
      {...rootProps}
    />
  );
}

function Example(
  props: Omit<FieldRootProps, "children"> & {
    withLabel?: boolean;
    withDescription?: boolean;
    errorProps?: FieldErrorProps;
  },
) {
  const { withLabel = true, withDescription = true, errorProps, ...rootProps } = props;
  return (
    <FieldRoot {...rootProps}>
      {withLabel ? <FieldLabel>Email</FieldLabel> : null}
      <FieldControl type="email" />
      {withDescription ? <FieldDescription>We never share it.</FieldDescription> : null}
      <FieldError {...errorProps}>Enter a valid email.</FieldError>
    </FieldRoot>
  );
}

const control = () => screen.getByRole("textbox");
const error = () => screen.queryByRole("alert");
const parts = () => document.querySelectorAll('[data-scope="field"]');

describe("Field", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Field).toEqual({
      Root: FieldRoot,
      Label: FieldLabel,
      Control: FieldControl,
      Description: FieldDescription,
      Error: FieldError,
      Content: FieldContent,
    });
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<FieldLabel>Email</FieldLabel>)).toThrow(
      "[kimak] Field parts must be wrapped in FieldRoot",
    );
    vi.restoreAllMocks();
  });

  it("renders every part with the field anatomy", () => {
    render(<Example invalid />);
    expect([...parts()].map((part) => [part.tagName, part.getAttribute("data-slot")])).toEqual([
      ["DIV", "root"],
      ["LABEL", "label"],
      ["INPUT", "control"],
      ["P", "description"],
      ["DIV", "error"],
    ]);
  });

  it("groups the label, the description, and the error in FieldContent", () => {
    render(
      <FieldRoot invalid disabled>
        <FieldControl type="checkbox" />
        <FieldContent data-testid="content">
          <FieldLabel>Accept terms</FieldLabel>
          <FieldDescription>You can withdraw at any time.</FieldDescription>
          <FieldError>You must accept the terms.</FieldError>
        </FieldContent>
      </FieldRoot>,
    );
    const content = screen.getByTestId("content");
    expect(content.tagName).toBe("DIV");
    expect(content).toHaveAttribute("data-scope", "field");
    expect(content).toHaveAttribute("data-slot", "content");
    expect(content).toHaveAttribute("data-invalid", "");
    expect(content).toHaveAttribute("data-disabled", "");
    expect(content).not.toHaveAttribute("role");
    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(checkbox).toHaveAccessibleDescription(
      "You can withdraw at any time. You must accept the terms.",
    );
  });

  it("points the label at the control", () => {
    render(<Example />);
    expect(screen.getByLabelText("Email")).toBe(control());
    expect(screen.getByText("Email")).toHaveAttribute("for", control().id);
  });

  it("focuses the control when the label is clicked", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByText("Email"));
    expect(control()).toHaveFocus();
  });

  it("describes the control by the description", () => {
    render(<Example />);
    expect(control()).toHaveAccessibleDescription("We never share it.");
  });

  it("omits aria-describedby when no description or error is rendered", () => {
    render(<Example withDescription={false} />);
    expect(control()).not.toHaveAttribute("aria-describedby");
  });

  it("renders the error only while invalid", () => {
    const { rerender } = render(<Example />);
    expect(error()).toBeNull();
    rerender(<Example invalid />);
    expect(error()).toHaveTextContent("Enter a valid email.");
    rerender(<Example />);
    expect(error()).toBeNull();
  });

  it("describes the control by the error only while invalid", () => {
    const { rerender } = render(<Example />);
    expect(control()).toHaveAccessibleDescription("We never share it.");
    rerender(<Example invalid />);
    expect(control()).toHaveAccessibleDescription("We never share it. Enter a valid email.");
    expect(control().getAttribute("aria-describedby")).toBe(
      `${screen.getByText("We never share it.").id} ${error()?.id}`,
    );
    rerender(<Example />);
    expect(control()).toHaveAccessibleDescription("We never share it.");
  });

  it("drops a part from aria-describedby when it unmounts", async () => {
    const { rerender } = render(<Example />);
    expect(control()).toHaveAttribute("aria-describedby");
    rerender(<Example withDescription={false} />);
    await waitFor(() => expect(control()).not.toHaveAttribute("aria-describedby"));
  });

  it("keeps the error mounted with forceMount and references it only while invalid", () => {
    const { rerender } = render(<Example errorProps={{ forceMount: true }} />);
    expect(error()).not.toBeNull();
    expect(control()).toHaveAccessibleDescription("We never share it.");
    rerender(<Example invalid errorProps={{ forceMount: true }} />);
    expect(control()).toHaveAccessibleDescription("We never share it. Enter a valid email.");
  });

  it("announces the error with role=alert", () => {
    render(<Example invalid />);
    expect(error()).toHaveAttribute("role", "alert");
    expect(error()).toHaveTextContent("Enter a valid email.");
  });

  it("marks the control invalid with aria-invalid and every part with data-invalid", () => {
    const { rerender } = render(<Example />);
    expect(control()).not.toHaveAttribute("aria-invalid");
    for (const part of parts()) expect(part).not.toHaveAttribute("data-invalid");

    rerender(<Example invalid />);
    expect(control()).toHaveAttribute("aria-invalid", "true");
    expect(parts()).toHaveLength(5);
    for (const part of parts()) expect(part).toHaveAttribute("data-invalid", "");
  });

  it("applies disabled, required, and readOnly natively to the control", () => {
    render(<Example disabled required readOnly />);
    expect(control()).toBeDisabled();
    expect(control()).toBeRequired();
    expect(control()).toHaveAttribute("readonly");
  });

  it("writes the field state as data attributes on every part", () => {
    render(<Example invalid disabled required readOnly />);
    for (const part of parts()) {
      expect(part).toHaveAttribute("data-invalid", "");
      expect(part).toHaveAttribute("data-disabled", "");
      expect(part).toHaveAttribute("data-required", "");
      expect(part).toHaveAttribute("data-readonly", "");
    }
  });

  it("lets the control's own disabled, required, and readOnly win over the field's", () => {
    render(
      <FieldRoot disabled readOnly>
        <FieldLabel>Email</FieldLabel>
        <FieldControl disabled={false} readOnly={false} required />
      </FieldRoot>,
    );
    expect(control()).toBeEnabled();
    expect(control()).not.toHaveAttribute("data-disabled");
    expect(control()).not.toHaveAttribute("readonly");
    expect(control()).toBeRequired();
    expect(control()).toHaveAttribute("data-required", "");
  });

  it("applies ids overrides to the parts", () => {
    render(<Example ids={{ control: "email-input", error: "email-error" }} invalid />);
    expect(control()).toHaveAttribute("id", "email-input");
    expect(screen.getByText("Email")).toHaveAttribute("for", "email-input");
    expect(error()).toHaveAttribute("id", "email-error");
  });

  it("composes the control onto another element with render", () => {
    render(
      <FieldRoot invalid>
        <FieldLabel>Bio</FieldLabel>
        <FieldControl render={<textarea data-testid="bio" />} />
        <FieldError>Too long.</FieldError>
      </FieldRoot>,
    );
    const bio = screen.getByTestId("bio");
    expect(bio.tagName).toBe("TEXTAREA");
    expect(screen.getByLabelText("Bio")).toBe(bio);
    expect(bio).toHaveAttribute("data-slot", "control");
    expect(bio).toHaveAccessibleDescription("Too long.");
  });

  it("forwards host attributes and className to the parts", () => {
    render(
      <FieldRoot className="field" data-testid="root">
        <FieldLabel className="label">Email</FieldLabel>
        <FieldControl className="input" placeholder="you@example.com" />
      </FieldRoot>,
    );
    expect(screen.getByTestId("root")).toHaveClass("field");
    expect(screen.getByText("Email")).toHaveClass("label");
    expect(control()).toHaveClass("input");
    expect(control()).toHaveAttribute("placeholder", "you@example.com");
  });

  it("re-renders useField consumers when the field state changes", () => {
    function State() {
      return <span data-testid="state">{useField().invalid ? "invalid" : "valid"}</span>;
    }
    const { rerender } = render(
      <FieldRoot>
        <State />
      </FieldRoot>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("valid");
    rerender(
      <FieldRoot invalid>
        <State />
      </FieldRoot>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("invalid");
  });

  it("does not re-attach part refs when the field re-renders", async () => {
    const user = userEvent.setup();
    const labelRef = vi.fn();
    const errorRef = vi.fn();
    function Toggle() {
      const [count, setCount] = useState(0);
      return (
        <FieldRoot invalid>
          <FieldLabel ref={labelRef}>Email</FieldLabel>
          <FieldControl />
          <FieldError ref={errorRef}>Required.</FieldError>
          <button type="button" onClick={() => setCount((current) => current + 1)}>
            Count {count}
          </button>
        </FieldRoot>
      );
    }
    render(<Toggle />);
    await user.click(screen.getByRole("button", { name: "Count 0" }));
    await user.click(screen.getByRole("button", { name: "Count 1" }));
    expect(labelRef.mock.calls).toEqual([[screen.getByText("Email")]]);
    expect(errorRef.mock.calls).toEqual([[error()]]);
  });

  it("has no axe violations when valid", async () => {
    const { container } = render(<Example />);
    await expectNoAxeViolations(container);
  });

  it("has no axe violations when invalid", async () => {
    const { container } = render(<Example invalid required />);
    expect(error()).not.toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe("Field control binding", () => {
  function ControlExample(
    props: Omit<FieldRootProps, "children"> & { control?: FakeControlProps },
  ) {
    const { control: controlProps, ...rootProps } = props;
    return (
      <FieldRoot {...rootProps}>
        <FieldLabel>Accept terms</FieldLabel>
        <FakeControl {...controlProps} />
        <FieldDescription>You can withdraw at any time.</FieldDescription>
        <FieldError>You must accept the terms.</FieldError>
      </FieldRoot>
    );
  }

  const fake = () => screen.getByRole("checkbox", { name: "Accept terms" });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns null outside a field", () => {
    function Probe() {
      return <span data-testid="binding">{JSON.stringify(useFieldControl())}</span>;
    }
    render(<Probe />);
    expect(screen.getByTestId("binding")).toHaveTextContent("null");
  });

  it("gives a custom control the id the label points at", () => {
    render(<ControlExample />);
    expect(fake().tagName).toBe("BUTTON");
    expect(screen.getByText("Accept terms")).toHaveAttribute("for", fake().id);
  });

  it("activates a custom button control from the label", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ControlExample control={{ onClick }} />);
    await user.click(screen.getByText("Accept terms"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("describes a custom control by the field's description and error", () => {
    const { rerender } = render(<ControlExample />);
    expect(fake()).toHaveAccessibleDescription("You can withdraw at any time.");
    rerender(<ControlExample invalid />);
    expect(fake()).toHaveAccessibleDescription(
      "You can withdraw at any time. You must accept the terms.",
    );
  });

  it("inherits disabled, invalid, required, and readOnly from the field", () => {
    render(<ControlExample disabled invalid required readOnly />);
    expect(fake()).toBeDisabled();
    expect(fake()).toHaveAttribute("aria-invalid", "true");
    expect(fake()).toHaveAttribute("aria-required", "true");
    expect(fake()).toHaveAttribute("aria-readonly", "true");
    expect(fake()).toHaveAttribute("data-invalid", "");
  });

  it("lets explicit control props win over the field", () => {
    render(
      <ControlExample
        disabled
        invalid
        control={{ disabled: false, invalid: false, "aria-describedby": "own-help" }}
      />,
    );
    expect(fake()).toBeEnabled();
    expect(fake()).not.toHaveAttribute("aria-invalid");
    expect(fake()).toHaveAttribute("aria-describedby", "own-help");
  });

  it("names a non-labelable control with aria-labelledby", () => {
    render(
      <FieldRoot>
        <FieldLabel>Plan</FieldLabel>
        <FakeControl labelable={false} />
      </FieldRoot>,
    );
    const group = screen.getByRole("radiogroup", { name: "Plan" });
    expect(group).toHaveAttribute("aria-labelledby", screen.getByText("Plan").id);
  });

  it("re-renders a joined control only when the binding changes", async () => {
    const onRender = vi.fn();
    const Joined = memo(function Joined() {
      return <FakeControl onRender={onRender} />;
    });
    function Harness({ dir, invalid }: { dir: "ltr" | "rtl"; invalid: boolean }) {
      return (
        <FieldRoot dir={dir} invalid={invalid}>
          <FieldLabel>Accept terms</FieldLabel>
          <Joined />
        </FieldRoot>
      );
    }
    const { rerender } = render(<Harness dir="ltr" invalid={false} />);
    const settled = onRender.mock.calls.length;

    rerender(<Harness dir="rtl" invalid={false} />);
    expect(onRender).toHaveBeenCalledTimes(settled);

    rerender(<Harness dir="rtl" invalid />);
    // A control behind a memo boundary picks the change up once the root flushes its props,
    // right after the commit.
    await waitFor(() => expect(fake()).toHaveAttribute("aria-invalid", "true"));
    expect(onRender.mock.calls.length).toBeGreaterThan(settled);
  });

  it("has no axe violations with a custom control", async () => {
    const { container } = render(<ControlExample invalid required />);
    await expectNoAxeViolations(container);
  });
});

describe("Field label and the control's own id", () => {
  const label = () => screen.getByText("Email");

  it("the label follows an explicit id on FieldControl", async () => {
    render(
      <FieldRoot>
        <FieldLabel>Email</FieldLabel>
        <FieldControl id="email" />
      </FieldRoot>,
    );
    expect(control()).toHaveAttribute("id", "email");
    await waitFor(() => expect(label()).toHaveAttribute("for", "email"));
    expect(screen.getByLabelText("Email")).toBe(control());
  });

  it("the label follows an explicit id on a custom control", async () => {
    render(
      <FieldRoot>
        <FieldLabel>Email</FieldLabel>
        <FakeControl id="terms" />
      </FieldRoot>,
    );
    const fake = screen.getByRole("checkbox");
    expect(fake).toHaveAttribute("id", "terms");
    await waitFor(() => expect(label()).toHaveAttribute("for", "terms"));
  });

  it("the label follows a change of the control's id", async () => {
    function Harness({ id }: { id: string }) {
      return (
        <FieldRoot>
          <FieldLabel>Email</FieldLabel>
          <FieldControl id={id} />
        </FieldRoot>
      );
    }
    const { rerender } = render(<Harness id="email" />);
    await waitFor(() => expect(label()).toHaveAttribute("for", "email"));
    rerender(<Harness id="work-email" />);
    await waitFor(() => expect(label()).toHaveAttribute("for", "work-email"));
    expect(screen.getByLabelText("Email")).toBe(control());
  });

  it("an explicit for on the label wins", async () => {
    render(
      <FieldRoot>
        <FieldLabel htmlFor="elsewhere">Email</FieldLabel>
        <FieldControl id="email" />
      </FieldRoot>,
    );
    await Promise.resolve();
    expect(label()).toHaveAttribute("for", "elsewhere");
  });

  it("the common case renders once", async () => {
    // The probe sits where a label would, before the control. No label, description, or error:
    // their own mount reports would add renders of their own.
    const renders = { common: 0, explicit: 0 };
    // A profiler counts commits of the probe from outside render, which keeps render pure.
    function Probe({ name }: { name: keyof typeof renders }) {
      return (
        <Profiler
          id={name}
          onRender={() => {
            renders[name] += 1;
          }}
        >
          <ControlId testId={name} />
        </Profiler>
      );
    }
    function ControlId({ testId }: { testId: string }) {
      return <span data-testid={testId}>{useField().control.id}</span>;
    }
    render(
      <>
        <FieldRoot>
          <Probe name="common" />
          <FieldControl />
        </FieldRoot>
        <FieldRoot>
          <Probe name="explicit" />
          <FieldControl id="name" />
        </FieldRoot>
      </>,
    );
    await waitFor(() => expect(screen.getByTestId("explicit")).toHaveTextContent("name"));
    expect(renders.common).toBe(1);
    // An explicit id costs one more render, after the control has mounted.
    expect(renders.explicit).toBe(2);
  });
});
