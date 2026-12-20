import { flushPromises, mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import {
  bindFieldControl,
  createIds,
  createService,
  dataIf,
  machinePropKeys,
  mergeProps,
  splitProps,
  type FieldControlMachineProps,
  type Service,
} from "@kimak/core";
import { fieldSpec } from "@kimak/spec";
import { expectNoAxeViolations } from "@kimak/test-utils";
import {
  computed,
  createSSRApp,
  defineComponent,
  h,
  nextTick,
  ref,
  type Component,
  type PropType,
} from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createKimakId } from "../create-id.js";
import { optionalBoolean } from "../part.js";
import { useMachine } from "../use-machine.js";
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
} from "./index.js";

/**
 * Props the way a template compiles attributes (`<Input readonly>` is `{ readonly: "" }`), which
 * the typed props of `h()` reject.
 */
const templateProps = (props: Record<string, unknown>): Record<string, unknown> => props;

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

const FakeControl = defineComponent({
  name: "FakeControl",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<FakeMachineProps["ids"]>,
    disabled: optionalBoolean,
    invalid: optionalBoolean,
    required: optionalBoolean,
    readOnly: optionalBoolean,
    /** Renders a `div` with `role="radiogroup"`, which `<label for>` cannot label. */
    labelable: { type: Boolean, default: true },
    onRender: Function as PropType<() => void>,
  },
  setup(props, { attrs }) {
    const defaultId = createKimakId();
    // The lines every control adds to join a field:
    const field = useFieldControl();
    const bound = computed(() =>
      bindFieldControl(field(), splitProps(props, FAKE_MACHINE_KEYS)[0], {
        part: "root",
        labelable: props.labelable,
      }),
    );
    const service = useMachine(createFakeMachine, () => ({
      ...bound.value.props,
      id: bound.value.props.id ?? defaultId,
    }));

    return () => {
      props.onRender?.();
      const rootProps = mergeProps(getFakeRootProps(service), bound.value.attrs, attrs);
      if (!props.labelable) return h("div", { role: "radiogroup", ...rootProps });
      return h("button", {
        type: "button",
        role: "checkbox",
        "aria-checked": false,
        disabled: service.getSnapshot().props.disabled,
        ...rootProps,
      });
    };
  },
});

const Example = defineComponent({
  name: "FieldExample",
  inheritAttrs: false,
  props: {
    withLabel: { type: Boolean, default: true },
    withDescription: { type: Boolean, default: true },
    errorProps: Object as PropType<Record<string, unknown>>,
  },
  setup(props, { attrs }) {
    return () =>
      h(FieldRoot, attrs, () => [
        props.withLabel ? h(FieldLabel, null, () => "Email") : null,
        h(FieldControl, { type: "email" }),
        props.withDescription ? h(FieldDescription, null, () => "We never share it.") : null,
        h(FieldError, props.errorProps ?? null, () => "Enter a valid email."),
      ]);
  },
});

let unmount: (() => void) | undefined;

function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

/** Mounts a render function, like a template, and returns the wrapper. */
function renderTree(tree: () => ReturnType<typeof h> | ReturnType<typeof h>[]) {
  return render(defineComponent({ setup: () => tree }));
}

afterEach(() => {
  unmount?.();
  unmount = undefined;
  vi.restoreAllMocks();
});

const control = () => document.querySelector<HTMLElement>('[data-slot="control"]') as HTMLElement;
const error = () => document.querySelector<HTMLElement>('[role="alert"]');
const parts = () => document.querySelectorAll<HTMLElement>('[data-scope="field"]');

function byText(text: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("body *")).find(
    (node) => node.children.length === 0 && node.textContent?.trim() === text,
  );
  if (!match) throw new Error(`No element with text ${text}`);
  return match;
}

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

  it("declares every machine prop from the spec", () => {
    expect(Object.keys(FieldRoot.props)).toEqual(
      expect.arrayContaining([...machinePropKeys(fieldSpec)]),
    );
  });

  it("throws when a part is used outside its root", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => mount(FieldLabel)).toThrow("[kimak] Field parts must be wrapped in FieldRoot");
  });

  it("renders every part with the field anatomy", () => {
    render(Example, { invalid: true });
    expect([...parts()].map((part) => [part.tagName, part.getAttribute("data-slot")])).toEqual([
      ["DIV", "root"],
      ["LABEL", "label"],
      ["INPUT", "control"],
      ["P", "description"],
      ["DIV", "error"],
    ]);
  });

  it("groups the label, the description, and the error in FieldContent", async () => {
    renderTree(() =>
      h(FieldRoot, { invalid: true, disabled: true }, () => [
        h(FieldControl, { type: "checkbox" }),
        h(FieldContent, { "data-testid": "content" }, () => [
          h(FieldLabel, null, () => "Accept terms"),
          h(FieldDescription, null, () => "You can withdraw at any time."),
          h(FieldError, null, () => "You must accept the terms."),
        ]),
      ]),
    );
    await nextTick();
    const content = document.querySelector('[data-testid="content"]') as HTMLElement;
    expect(content.tagName).toBe("DIV");
    expect(content).toHaveAttribute("data-scope", "field");
    expect(content).toHaveAttribute("data-slot", "content");
    expect(content).toHaveAttribute("data-invalid", "");
    expect(content).toHaveAttribute("data-disabled", "");
    expect(content).not.toHaveAttribute("role");
    expect(control()).toHaveAccessibleName("Accept terms");
    expect(control()).toHaveAccessibleDescription(
      "You can withdraw at any time. You must accept the terms.",
    );
  });

  it("points the label at the control", () => {
    render(Example);
    expect(control()).toHaveAccessibleName("Email");
    expect(byText("Email")).toHaveAttribute("for", control().id);
  });

  it("focuses the control when the label is clicked", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(byText("Email"));
    expect(control()).toHaveFocus();
  });

  it("describes the control by the description", async () => {
    render(Example);
    await nextTick();
    expect(control()).toHaveAccessibleDescription("We never share it.");
  });

  it("omits aria-describedby when no description or error is rendered", async () => {
    render(Example, { withDescription: false });
    await nextTick();
    expect(control()).not.toHaveAttribute("aria-describedby");
  });

  it("renders the error only while invalid", async () => {
    const wrapper = render(Example);
    expect(error()).toBeNull();
    await wrapper.setProps({ invalid: true });
    expect(error()).toHaveTextContent("Enter a valid email.");
    await wrapper.setProps({ invalid: false });
    expect(error()).toBeNull();
  });

  it("describes the control by the error only while invalid", async () => {
    const wrapper = render(Example);
    await nextTick();
    expect(control()).toHaveAccessibleDescription("We never share it.");
    await wrapper.setProps({ invalid: true });
    await nextTick();
    expect(control()).toHaveAccessibleDescription("We never share it. Enter a valid email.");
    expect(control().getAttribute("aria-describedby")).toBe(
      `${byText("We never share it.").id} ${error()?.id}`,
    );
    await wrapper.setProps({ invalid: false });
    expect(control()).toHaveAccessibleDescription("We never share it.");
  });

  it("drops a part from aria-describedby when it unmounts", async () => {
    const wrapper = render(Example);
    await nextTick();
    expect(control()).toHaveAttribute("aria-describedby");
    await wrapper.setProps({ withDescription: false });
    await vi.waitFor(() => expect(control()).not.toHaveAttribute("aria-describedby"));
  });

  it("keeps the error mounted with forceMount and references it only while invalid", async () => {
    const wrapper = render(Example, { errorProps: { forceMount: true } });
    await nextTick();
    expect(error()).not.toBeNull();
    expect(control()).toHaveAccessibleDescription("We never share it.");
    await wrapper.setProps({ invalid: true });
    expect(control()).toHaveAccessibleDescription("We never share it. Enter a valid email.");
  });

  it("announces the error with role=alert", () => {
    render(Example, { invalid: true });
    expect(error()).toHaveAttribute("role", "alert");
    expect(error()).toHaveTextContent("Enter a valid email.");
  });

  it("marks the control invalid with aria-invalid and every part with data-invalid", async () => {
    const wrapper = render(Example);
    expect(control()).not.toHaveAttribute("aria-invalid");
    for (const part of parts()) expect(part).not.toHaveAttribute("data-invalid");

    await wrapper.setProps({ invalid: true });
    expect(control()).toHaveAttribute("aria-invalid", "true");
    expect(parts()).toHaveLength(5);
    for (const part of parts()) expect(part).toHaveAttribute("data-invalid", "");
  });

  it("applies disabled, required, and readOnly natively to the control", () => {
    render(Example, { disabled: true, required: true, readOnly: true });
    expect(control()).toBeDisabled();
    expect(control()).toBeRequired();
    expect(control()).toHaveAttribute("readonly");
  });

  it("writes the field state as data attributes on every part", () => {
    render(Example, { invalid: true, disabled: true, required: true, readOnly: true });
    for (const part of parts()) {
      expect(part).toHaveAttribute("data-invalid", "");
      expect(part).toHaveAttribute("data-disabled", "");
      expect(part).toHaveAttribute("data-required", "");
      expect(part).toHaveAttribute("data-readonly", "");
    }
  });

  it("lets the control's own disabled, required, and readOnly win over the field's", () => {
    renderTree(() =>
      h(FieldRoot, { disabled: true, readOnly: true }, () => [
        h(FieldLabel, null, () => "Email"),
        h(FieldControl, { disabled: false, readOnly: false, required: true }),
      ]),
    );
    expect(control()).toBeEnabled();
    expect(control()).not.toHaveAttribute("data-disabled");
    expect(control()).not.toHaveAttribute("readonly");
    expect(control()).toBeRequired();
    expect(control()).toHaveAttribute("data-required", "");
  });

  it.each([
    ["readonly", ""],
    ["readonly", "readonly"],
    ["read-only", ""],
    ["readOnly", true],
  ])("makes the control read-only from %s=%o, as its own flag", (name, value) => {
    // `<FieldControl readonly>` compiles to `{ readonly: "" }`.
    renderTree(() =>
      h(FieldRoot, null, () => [
        h(FieldLabel, null, () => "Email"),
        h(FieldControl, { [name]: value }),
      ]),
    );
    expect(control()).toHaveAttribute("readonly");
    expect(control()).toHaveAttribute("data-readonly", "");
    expect(byText("Email")).not.toHaveAttribute("data-readonly");
  });

  it.each([
    ["readonly", ""],
    ["readonly", "readonly"],
    ["read-only", ""],
    ["readOnly", true],
  ])("makes the field read-only from %s=%o on the root", (name, value) => {
    // `<FieldRoot readonly>` compiles to `{ readonly: "" }`.
    renderTree(() =>
      h(FieldRoot, { [name]: value, "data-testid": "root" }, () => [
        h(FieldLabel, null, () => "Email"),
        h(FieldControl),
      ]),
    );
    const root = document.querySelector('[data-testid="root"]') as HTMLElement;
    expect(root).not.toHaveAttribute("readonly");
    expect(root).toHaveAttribute("data-readonly", "");
    expect(byText("Email")).toHaveAttribute("data-readonly", "");
    expect(control()).toHaveAttribute("readonly");
  });

  it("lets readOnly win over readonly on the root", () => {
    renderTree(() => h(FieldRoot, { readOnly: false, readonly: true }, () => [h(FieldControl)]));
    expect(control()).not.toHaveAttribute("readonly");
  });

  it("lets :readonly=false on the control override a read-only field", () => {
    renderTree(() =>
      h(FieldRoot, { readOnly: true }, () => [
        h(FieldLabel, null, () => "Email"),
        h(FieldControl, { readonly: false }),
      ]),
    );
    expect(control()).not.toHaveAttribute("readonly");
    expect(control()).not.toHaveAttribute("data-readonly");
    expect(byText("Email")).toHaveAttribute("data-readonly", "");
  });

  it("casts disabled and required written as template attributes on the control", () => {
    renderTree(() =>
      h(FieldRoot, null, () => [
        h(FieldLabel, null, () => "Email"),
        h(FieldControl, templateProps({ disabled: "", required: "" })),
      ]),
    );
    expect(control()).toBeDisabled();
    expect(control()).toBeRequired();
    expect(control()).toHaveAttribute("data-disabled", "");
    expect(control()).toHaveAttribute("data-required", "");
  });

  it("applies ids overrides to the parts", () => {
    render(Example, { ids: { control: "email-input", error: "email-error" }, invalid: true });
    expect(control()).toHaveAttribute("id", "email-input");
    expect(byText("Email")).toHaveAttribute("for", "email-input");
    expect(error()).toHaveAttribute("id", "email-error");
  });

  it("composes the control onto another element with as", async () => {
    renderTree(() =>
      h(FieldRoot, { invalid: true }, () => [
        h(FieldLabel, null, () => "Bio"),
        h(FieldControl, { as: "textarea", "data-testid": "bio" }),
        h(FieldError, null, () => "Too long."),
      ]),
    );
    await nextTick();
    const bio = document.querySelector('[data-testid="bio"]') as HTMLElement;
    expect(bio.tagName).toBe("TEXTAREA");
    expect(bio).toHaveAccessibleName("Bio");
    expect(bio).toHaveAttribute("data-slot", "control");
    expect(bio).toHaveAccessibleDescription("Too long.");
  });

  it("forwards host attributes and class to the parts", () => {
    renderTree(() =>
      h(FieldRoot, { class: "field", "data-testid": "root" }, () => [
        h(FieldLabel, { class: "label" }, () => "Email"),
        h(FieldControl, { class: "input", placeholder: "you@example.com" }),
      ]),
    );
    expect(document.querySelector('[data-testid="root"]')).toHaveClass("field");
    expect(byText("Email")).toHaveClass("label");
    expect(control()).toHaveClass("input");
    expect(control()).toHaveAttribute("placeholder", "you@example.com");
  });

  it("re-renders useField consumers when the field state changes", async () => {
    const State = defineComponent({
      setup() {
        const getField = useField();
        return () =>
          h("span", { "data-testid": "state" }, getField().invalid ? "invalid" : "valid");
      },
    });
    const invalid = ref(false);
    renderTree(() => h(FieldRoot, { invalid: invalid.value }, () => h(State)));
    const state = () => document.querySelector('[data-testid="state"]');
    expect(state()).toHaveTextContent("valid");
    invalid.value = true;
    await nextTick();
    expect(state()).toHaveTextContent("invalid");
  });

  it("does not re-attach part refs when the field re-renders", async () => {
    // In Vue a consumer `ref` on a part receives the part's instance, never the element through
    // the part's props; the part's own element ref is `service.ref(...)`, created once. So the
    // check is that no part is ever detached (`null`) or replaced while the field re-renders.
    const user = userEvent.setup();
    const labelRef = vi.fn();
    const errorRef = vi.fn();
    const count = ref(0);
    renderTree(() =>
      h(FieldRoot, { invalid: true }, () => [
        h(FieldLabel, { ref: labelRef }, () => "Email"),
        h(FieldControl),
        h(FieldError, { ref: errorRef }, () => "Required."),
        h("button", { type: "button", onClick: () => count.value++ }, `Count ${count.value}`),
      ]),
    );
    const label = byText("Email");
    const alert = error();
    await user.click(byText("Count 0"));
    await user.click(byText("Count 1"));
    await nextTick();
    expect(byText("Email")).toBe(label);
    expect(error()).toBe(alert);
    for (const [spy, element] of [
      [labelRef, label],
      [errorRef, alert],
    ] as const) {
      expect(spy).toHaveBeenCalled();
      for (const [instance] of spy.mock.calls) {
        expect((instance as { $el: unknown } | null)?.$el).toBe(element);
      }
    }
    expect(control().getAttribute("aria-describedby")).toBe(alert?.id);
  });

  it("has no axe violations when valid", async () => {
    const wrapper = render(Example);
    await nextTick();
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });

  it("has no axe violations when invalid", async () => {
    const wrapper = render(Example, { invalid: true, required: true });
    await nextTick();
    expect(error()).not.toBeNull();
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});

describe("Field control binding", () => {
  const ControlExample = defineComponent({
    name: "ControlExample",
    inheritAttrs: false,
    props: {
      control: Object as PropType<Record<string, unknown>>,
    },
    setup(props, { attrs }) {
      return () =>
        h(FieldRoot, attrs, () => [
          h(FieldLabel, null, () => "Accept terms"),
          h(FakeControl, props.control ?? null),
          h(FieldDescription, null, () => "You can withdraw at any time."),
          h(FieldError, null, () => "You must accept the terms."),
        ]);
    },
  });

  const fake = () => document.querySelector<HTMLElement>('[role="checkbox"]') as HTMLElement;

  it("returns null outside a field", () => {
    const Probe = defineComponent({
      setup() {
        const field = useFieldControl();
        return () => h("span", { "data-testid": "binding" }, JSON.stringify(field()));
      },
    });
    render(Probe);
    expect(document.querySelector('[data-testid="binding"]')).toHaveTextContent("null");
  });

  it("gives a custom control the id the label points at", () => {
    render(ControlExample);
    expect(fake().tagName).toBe("BUTTON");
    expect(fake()).toHaveAccessibleName("Accept terms");
    expect(byText("Accept terms")).toHaveAttribute("for", fake().id);
  });

  it("activates a custom button control from the label", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(ControlExample, { control: { onClick } });
    await user.click(byText("Accept terms"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("describes a custom control by the field's description and error", async () => {
    const wrapper = render(ControlExample);
    await nextTick();
    expect(fake()).toHaveAccessibleDescription("You can withdraw at any time.");
    await wrapper.setProps({ invalid: true });
    await nextTick();
    expect(fake()).toHaveAccessibleDescription(
      "You can withdraw at any time. You must accept the terms.",
    );
  });

  it("inherits disabled, invalid, required, and readOnly from the field", () => {
    render(ControlExample, { disabled: true, invalid: true, required: true, readOnly: true });
    expect(fake()).toBeDisabled();
    expect(fake()).toHaveAttribute("aria-invalid", "true");
    expect(fake()).toHaveAttribute("aria-required", "true");
    expect(fake()).toHaveAttribute("aria-readonly", "true");
    expect(fake()).toHaveAttribute("data-invalid", "");
  });

  it("lets explicit control props win over the field", async () => {
    render(ControlExample, {
      disabled: true,
      invalid: true,
      control: { disabled: false, invalid: false, "aria-describedby": "own-help" },
    });
    await nextTick();
    expect(fake()).toBeEnabled();
    expect(fake()).not.toHaveAttribute("aria-invalid");
    expect(fake()).toHaveAttribute("aria-describedby", "own-help");
  });

  it("names a non-labelable control with aria-labelledby", async () => {
    renderTree(() =>
      h(FieldRoot, null, () => [
        h(FieldLabel, null, () => "Plan"),
        h(FakeControl, { labelable: false }),
      ]),
    );
    await nextTick();
    const group = document.querySelector('[role="radiogroup"]') as HTMLElement;
    expect(group).toHaveAccessibleName("Plan");
    expect(group).toHaveAttribute("aria-labelledby", byText("Plan").id);
  });

  it("re-renders a joined control only when the binding changes", async () => {
    const onRender = vi.fn();
    const dir = ref<"ltr" | "rtl">("ltr");
    const invalid = ref(false);
    renderTree(() =>
      h(FieldRoot, { dir: dir.value, invalid: invalid.value }, () => [
        h(FieldLabel, null, () => "Accept terms"),
        h(FakeControl, { onRender }),
      ]),
    );
    await nextTick();
    const settled = onRender.mock.calls.length;

    dir.value = "rtl";
    await nextTick();
    expect(document.querySelector('[data-slot="root"]')).toHaveAttribute("dir", "rtl");
    expect(onRender).toHaveBeenCalledTimes(settled);

    invalid.value = true;
    await nextTick();
    expect(fake()).toHaveAttribute("aria-invalid", "true");
    expect(onRender.mock.calls.length).toBeGreaterThan(settled);
  });

  it("has no axe violations with a custom control", async () => {
    const wrapper = render(ControlExample, { invalid: true, required: true });
    await nextTick();
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });
});

describe("Field label and the control's own id", () => {
  const label = () => byText("Email");

  it("the label follows an explicit id on FieldControl", async () => {
    renderTree(() =>
      h(FieldRoot, null, () => [
        h(FieldLabel, null, () => "Email"),
        h(FieldControl, { id: "email" }),
      ]),
    );
    expect(control()).toHaveAttribute("id", "email");
    await vi.waitFor(() => expect(label()).toHaveAttribute("for", "email"));
    expect(control()).toHaveAccessibleName("Email");
  });

  it("the label follows an explicit id on a custom control", async () => {
    renderTree(() =>
      h(FieldRoot, null, () => [
        h(FieldLabel, null, () => "Email"),
        h(FakeControl, { id: "terms" }),
      ]),
    );
    const fake = document.querySelector('[role="checkbox"]') as HTMLElement;
    expect(fake).toHaveAttribute("id", "terms");
    await vi.waitFor(() => expect(label()).toHaveAttribute("for", "terms"));
  });

  it("the label follows a change of the control's id", async () => {
    const id = ref("email");
    renderTree(() =>
      h(FieldRoot, null, () => [
        h(FieldLabel, null, () => "Email"),
        h(FieldControl, { id: id.value }),
      ]),
    );
    await vi.waitFor(() => expect(label()).toHaveAttribute("for", "email"));
    id.value = "work-email";
    await vi.waitFor(() => expect(label()).toHaveAttribute("for", "work-email"));
    expect(control()).toHaveAccessibleName("Email");
  });

  it("an explicit for on the label wins", async () => {
    renderTree(() =>
      h(FieldRoot, null, () => [
        h(FieldLabel, { for: "elsewhere" }, () => "Email"),
        h(FieldControl, { id: "email" }),
      ]),
    );
    await nextTick();
    await nextTick();
    expect(label()).toHaveAttribute("for", "elsewhere");
  });

  it("the common case renders once", async () => {
    // The probe sits where a label would, before the control. No label, description, or error:
    // their own mount reports would add renders of their own.
    const renders = { common: 0, explicit: 0 };
    const controlIds = { common: "", explicit: "" };
    const Probe = defineComponent({
      props: { count: { type: String as PropType<keyof typeof renders>, required: true } },
      setup(props) {
        const getField = useField();
        return () => {
          controlIds[props.count] = getField().control.id;
          renders[props.count] += 1;
          return null;
        };
      },
    });
    renderTree(() => [
      h(FieldRoot, null, () => [h(Probe, { count: "common" }), h(FieldControl)]),
      h(FieldRoot, null, () => [h(Probe, { count: "explicit" }), h(FieldControl, { id: "name" })]),
    ]);
    await vi.waitFor(() => expect(controlIds.explicit).toBe("name"));
    await nextTick();
    expect(renders.common).toBe(1);
    // An explicit id costs one more render, after the control has mounted.
    expect(renders.explicit).toBe(2);
  });
});

describe("Field after server rendering and hydration", () => {
  /**
   * Renders `component` to a string, puts the markup in the document, hydrates it, and waits for
   * the updates the mount reports cause. Refs do not run on the server, so the markup never has
   * what a part learns about its siblings from them.
   */
  async function hydrate(component: Component) {
    const container = document.createElement("div");
    container.innerHTML = await renderToString(createSSRApp(component));
    document.body.append(container);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const app = createSSRApp(component);
    app.mount(container);
    unmount = () => app.unmount();
    await nextTick();
    await flushPromises();
    expect(warn).not.toHaveBeenCalled();
  }

  it("a control after the label is labelled by it when it cannot take a for", async () => {
    // The label reports itself while Vue hydrates, before the control's first client render.
    // The control must still render what the server rendered and then update.
    await hydrate(
      defineComponent({
        setup: () => () =>
          h(FieldRoot, null, () => [
            h(FieldLabel, null, () => "Plan"),
            h(FakeControl, { labelable: false }),
          ]),
      }),
    );
    expect(document.querySelector('[role="radiogroup"]')).toHaveAttribute(
      "aria-labelledby",
      byText("Plan").id,
    );
  });

  it("a control after the description and the error is described by them", async () => {
    await hydrate(
      defineComponent({
        setup: () => () =>
          h(FieldRoot, { invalid: true }, () => [
            h(FieldDescription, null, () => "We never share it."),
            h(FieldError, null, () => "Enter a valid email."),
            h(FieldControl, { type: "email" }),
          ]),
      }),
    );
    expect(control()).toHaveAttribute(
      "aria-describedby",
      `${byText("We never share it.").id} ${byText("Enter a valid email.").id}`,
    );
  });

  it("a label after a control with an id of its own points at that id", async () => {
    // The control reports its id while Vue hydrates, before the label's first client render.
    await hydrate(
      defineComponent({
        setup: () => () =>
          h(FieldRoot, null, () => [
            h(FieldControl, { id: "email" }),
            h(FieldLabel, null, () => "Email"),
          ]),
      }),
    );
    expect(byText("Email")).toHaveAttribute("for", "email");
    expect(control()).toHaveAccessibleName("Email");
  });
});
