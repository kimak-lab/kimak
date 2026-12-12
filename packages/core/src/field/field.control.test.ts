// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { identityPropTypes } from "../normalize.js";
import { connectField } from "./field.connect.js";
import {
  bindFieldControl,
  createFieldControlSelector,
  getFieldControlAttrs,
  resolveFieldControlFlags,
  type FieldControlBinding,
  type FieldControlMachineProps,
} from "./field.control.js";
import { createFieldMachine } from "./field.machine.js";

/** The machine props of a checkbox-like control with a root and an indicator. */
type ControlProps = FieldControlMachineProps<"root" | "indicator">;

const controlRef = () => {};

const binding: FieldControlBinding = {
  id: "email:control",
  ref: controlRef,
  labelId: "email:label",
  describedBy: "email:description email:error",
  disabled: true,
  invalid: true,
  required: true,
  readOnly: false,
};

describe("createFieldControlSelector", () => {
  it("reads the binding from a field snapshot", () => {
    const service = createFieldMachine({ id: "email", invalid: true, required: true });
    service.send({ type: "PART_RENDERED", part: "description", rendered: true });
    expect(createFieldControlSelector(service)(service.getSnapshot())).toEqual({
      id: "email:control",
      ref: expect.any(Function),
      labelId: undefined,
      describedBy: "email:description",
      disabled: false,
      invalid: true,
      required: true,
      readOnly: false,
    });
  });

  it("returns the same selector and the same ref for the same service", () => {
    const service = createFieldMachine({ id: "email" });
    const select = createFieldControlSelector(service);
    expect(createFieldControlSelector(service)).toBe(select);
    service.send({ type: "PART_RENDERED", part: "label", rendered: true });
    expect(select(service.getSnapshot()).ref).toBe(select(service.getSnapshot()).ref);
    expect(connectField(service, identityPropTypes).control.ref).toBe(
      select(service.getSnapshot()).ref,
    );
  });
});

describe("resolveFieldControlFlags", () => {
  it("inherits omitted flags and keeps the control's own", () => {
    expect(resolveFieldControlFlags(binding, { disabled: false, readOnly: true })).toEqual({
      disabled: false,
      invalid: true,
      required: true,
      readOnly: true,
    });
  });
});

describe("getFieldControlAttrs", () => {
  it("wires a native element to the field", () => {
    expect(getFieldControlAttrs(binding)).toEqual({
      id: "email:control",
      ref: controlRef,
      "aria-describedby": "email:description email:error",
      "aria-invalid": true,
      disabled: true,
      required: true,
      readOnly: undefined,
      "data-invalid": "",
      "data-disabled": "",
      "data-required": "",
      "data-readonly": undefined,
    });
  });

  it("lets explicit control flags win over the field", () => {
    const attrs = getFieldControlAttrs(binding, { disabled: false, invalid: false });
    expect(attrs.disabled).toBeUndefined();
    expect(attrs["data-disabled"]).toBeUndefined();
    expect(attrs["aria-invalid"]).toBeUndefined();
    expect(attrs["data-invalid"]).toBeUndefined();
  });
});

describe("bindFieldControl", () => {
  it("returns the props unchanged and no attributes outside a field", () => {
    const props = { id: "terms", disabled: true };
    const bound = bindFieldControl(null, props, { part: "root" });
    expect(bound.props).toBe(props);
    expect(bound.attrs).toEqual({});
  });

  it("gives the labelled part the field's control id", () => {
    const bound = bindFieldControl(binding, {} as ControlProps, { part: "root" });
    expect(bound.props.ids).toEqual({ root: "email:control" });
  });

  it("keeps the control's other part ids", () => {
    const bound = bindFieldControl(
      binding,
      { ids: { indicator: "terms-indicator" } },
      { part: "root" },
    );
    expect(bound.props.ids).toEqual({ indicator: "terms-indicator", root: "email:control" });
  });

  it("keeps an explicit id on a root part", () => {
    const props = { id: "terms" } as ControlProps;
    const bound = bindFieldControl(binding, props, { part: "root" });
    expect(bound.props.id).toBe("terms");
    expect(bound.props.ids).toBeUndefined();
  });

  it("gives a labelled part other than root the field's id even with an explicit id", () => {
    const bound = bindFieldControl(
      binding,
      { id: "plan" } as FieldControlMachineProps<"root" | "trigger">,
      { part: "trigger" },
    );
    expect(bound.props.ids).toEqual({ trigger: "email:control" });
  });

  it("keeps an explicit id on the labelled part", () => {
    const ids = { root: "terms-root" };
    const bound = bindFieldControl(binding, { ids }, { part: "root" });
    expect(bound.props.ids).toBe(ids);
  });

  it("returns the same ids object for the same binding, ids, and part", () => {
    const ids = { indicator: "terms-indicator" };
    const first = bindFieldControl(binding, { ids }, { part: "root" });
    const second = bindFieldControl(binding, { ids }, { part: "root" });
    expect(second.props.ids).toBe(first.props.ids);
    expect(bindFieldControl(binding, {} as ControlProps, { part: "root" }).props.ids).toBe(
      bindFieldControl(binding, {} as ControlProps, { part: "root" }).props.ids,
    );
  });

  it("inherits disabled, invalid, required, and readOnly from the field", () => {
    const bound = bindFieldControl(binding, {}, { part: "root" });
    expect(bound.props).toMatchObject({
      disabled: true,
      invalid: true,
      required: true,
      readOnly: false,
    });
  });

  it("lets explicit control props win over the field", () => {
    const bound = bindFieldControl(
      binding,
      { disabled: false, required: false, readOnly: true },
      { part: "root" },
    );
    expect(bound.props).toMatchObject({
      disabled: false,
      invalid: true,
      required: false,
      readOnly: true,
    });
  });

  it("describes the control by the field's messages", () => {
    const bound = bindFieldControl(binding, {}, { part: "root" });
    expect(bound.attrs).toEqual({
      ref: controlRef,
      "aria-describedby": "email:description email:error",
      "aria-labelledby": undefined,
    });
  });

  it("names a non-labelable control with aria-labelledby", () => {
    const bound = bindFieldControl(binding, {}, { part: "root", labelable: false });
    expect(bound.attrs["aria-labelledby"]).toBe("email:label");
  });
});

describe("the field's control ref", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  function setup(props: Parameters<typeof createFieldMachine>[0] = { id: "email" }) {
    const service = createFieldMachine(props);
    const listener = vi.fn();
    service.subscribe(listener);
    const current = () => connectField(service, identityPropTypes);
    const input = document.createElement("input");
    document.body.append(input);
    return { service, listener, current, input, ref: current().control.ref };
  }

  const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

  it("changes nothing when the control carries the generated id", () => {
    const { listener, current, input, ref } = setup();
    input.id = "email:control";
    ref(input);
    expect(listener).not.toHaveBeenCalled();
    expect(current().getLabelProps().htmlFor).toBe("email:control");
  });

  it("points the label at the id the control was given", () => {
    const { service, listener, current, input, ref } = setup();
    input.id = "work-email";
    ref(input);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(service.getSnapshot().context.controlId).toBe("work-email");
    expect(current().getLabelProps().htmlFor).toBe("work-email");
    expect(current().control.id).toBe("work-email");
    expect(current().ids.control).toBe("work-email");
    expect(current().getControlProps().id).toBe("work-email");
  });

  it("reports a repeated attach of the same element once", () => {
    const { listener, input, ref } = setup();
    input.id = "work-email";
    ref(input);
    ref(input);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("follows a change of the mounted control's id", async () => {
    const { current, input, ref } = setup();
    input.id = "work-email";
    ref(input);
    input.id = "home-email";
    await flush();
    expect(current().getLabelProps().htmlFor).toBe("home-email");
    input.id = "email:control";
    await flush();
    expect(current().getLabelProps().htmlFor).toBe("email:control");
  });

  it("keeps the id across a detach and re-attach of the same element", async () => {
    const { listener, current, input, ref } = setup();
    input.id = "work-email";
    ref(input);
    ref(null);
    ref(input);
    await flush();
    expect(current().getLabelProps().htmlFor).toBe("work-email");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("keeps a control that attached before the previous one detached", async () => {
    const { current, input, ref } = setup();
    input.id = "work-email";
    ref(input);
    const next = document.createElement("textarea");
    next.id = "notes";
    document.body.append(next);
    ref(next);
    input.remove();
    ref(null);
    await flush();
    expect(current().getLabelProps().htmlFor).toBe("notes");
  });

  it("falls back to the generated id when the control leaves", async () => {
    const { current, input, ref } = setup();
    input.id = "work-email";
    ref(input);
    input.remove();
    ref(null);
    await flush();
    expect(current().getLabelProps().htmlFor).toBe("email:control");
    input.id = "other";
    await flush();
    expect(current().getLabelProps().htmlFor).toBe("email:control");
  });

  it("passes the ref to native controls and to bound controls", () => {
    const { current, ref } = setup();
    expect(getFieldControlAttrs(current().control).ref).toBe(ref);
    expect(bindFieldControl(current().control, {}, { part: "root" }).attrs.ref).toBe(ref);
  });
});
