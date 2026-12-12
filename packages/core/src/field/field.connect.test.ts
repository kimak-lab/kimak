import { describe, expect, it, vi } from "vitest";
import { fieldSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectField } from "./field.connect.js";
import { createFieldMachine } from "./field.machine.js";
import type { FieldProps, FieldRendered } from "./field.types.js";

function api(props: FieldProps = { id: "email" }) {
  const service = createFieldMachine(props);
  return {
    service,
    current: () => connectField(service, identityPropTypes),
    render: (part: keyof FieldRendered, rendered = true) => {
      service.send({ type: "PART_RENDERED", part, rendered });
    },
  };
}

describe("field connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current, render } = api({
      id: "email",
      invalid: true,
      disabled: true,
      required: true,
      readOnly: true,
    });
    render("description");
    render("error");
    expectConnectContract(fieldSpec, {
      root: current().getRootProps(),
      label: current().getLabelProps(),
      control: current().getControlProps(),
      description: current().getDescriptionProps(),
      error: current().getErrorProps(),
      content: current().getContentProps(),
    });
  });

  it("points the label at the control", () => {
    const { current } = api();
    const label = current().getLabelProps();
    const control = current().getControlProps();
    expect(label.htmlFor).toBe("email:control");
    expect(control.id).toBe("email:control");
    expect(label.id).toBe("email:label");
  });

  it("applies ids overrides to the parts", () => {
    const { current } = api({ id: "email", ids: { control: "email-input" } });
    expect(current().getLabelProps().htmlFor).toBe("email-input");
    expect(current().getControlProps().id).toBe("email-input");
    expect(current().control.id).toBe("email-input");
  });

  it("omits aria-describedby when no description or error is rendered", () => {
    const { current } = api({ id: "email", invalid: true });
    expect(current().getControlProps()["aria-describedby"]).toBeUndefined();
  });

  it("describes the control by the description", () => {
    const { current, render } = api();
    render("description");
    expect(current().getControlProps()["aria-describedby"]).toBe("email:description");
  });

  it("describes the control by the error only while invalid", () => {
    const { service, current, render } = api({ id: "email" });
    render("description");
    render("error");
    expect(current().getControlProps()["aria-describedby"]).toBe("email:description");

    service.setProps({ id: "email", invalid: true });
    expect(current().getControlProps()["aria-describedby"]).toBe("email:description email:error");
  });

  it("drops a part from aria-describedby when it unmounts", () => {
    const { current, render } = api({ id: "email", invalid: true });
    render("description");
    render("error");
    render("description", false);
    expect(current().getControlProps()["aria-describedby"]).toBe("email:error");
  });

  it("marks the control invalid with aria-invalid and every part with data-invalid", () => {
    const { current } = api({ id: "email", invalid: true });
    const field = current();
    expect(field.invalid).toBe(true);
    expect(field.getControlProps()["aria-invalid"]).toBe(true);
    for (const props of [
      field.getRootProps(),
      field.getLabelProps(),
      field.getControlProps(),
      field.getDescriptionProps(),
      field.getErrorProps(),
      field.getContentProps(),
    ]) {
      expect(props["data-invalid"]).toBe("");
    }
  });

  it("omits the state attributes while valid and enabled", () => {
    const { current } = api();
    const control = current().getControlProps();
    expect(control["aria-invalid"]).toBeUndefined();
    expect(control.disabled).toBeUndefined();
    expect(control.required).toBeUndefined();
    expect(control.readOnly).toBeUndefined();
    for (const attr of ["data-invalid", "data-disabled", "data-required", "data-readonly"]) {
      expect(current().getRootProps()[attr]).toBeUndefined();
    }
  });

  it("applies disabled, required, and readOnly natively to the control", () => {
    const { current } = api({ id: "email", disabled: true, required: true, readOnly: true });
    const control = current().getControlProps();
    expect(control.disabled).toBe(true);
    expect(control.required).toBe(true);
    expect(control.readOnly).toBe(true);
    expect(current().getLabelProps()).toMatchObject({
      "data-disabled": "",
      "data-required": "",
      "data-readonly": "",
    });
  });

  it("lets the control's own flags win over the field's", () => {
    const { current } = api({ id: "email", disabled: true });
    const control = current().getControlProps({ disabled: false, required: true });
    expect(control.disabled).toBeUndefined();
    expect(control["data-disabled"]).toBeUndefined();
    expect(control.required).toBe(true);
    expect(control["data-required"]).toBe("");
  });

  it("renders the content as a plain group with the field state", () => {
    const { current } = api({ id: "email", disabled: true });
    const content = current().getContentProps();
    expect(content).toMatchObject({
      "data-scope": "field",
      "data-slot": "content",
      "data-disabled": "",
      id: "email:content",
    });
    expect(Object.keys(content).filter((key) => key.startsWith("aria-") || key === "role")).toEqual(
      [],
    );
  });

  it("announces the error with role=alert", () => {
    const { current } = api({ id: "email", invalid: true });
    expect(current().getErrorProps().role).toBe("alert");
    expect(current().getErrorProps().id).toBe("email:error");
  });

  it("exposes the label id to controls only while the label is rendered", () => {
    const { current, render } = api();
    expect(current().control.labelId).toBeUndefined();
    render("label");
    expect(current().control.labelId).toBe("email:label");
  });

  it("tracks optional parts through their refs without notifying on repeats", async () => {
    const { service, current } = api({ id: "email", invalid: true });
    const listener = vi.fn();
    service.subscribe(listener);

    const node = {} as HTMLElement;
    const ref = current().getErrorProps().ref as (node: HTMLElement | null) => void;
    ref(node);
    ref(node);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(current().control.describedBy).toBe("email:error");

    ref(null);
    await Promise.resolve();
    expect(current().control.describedBy).toBeUndefined();
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("keeps the same context when a part reports the state it already has", () => {
    const { service, render } = api();
    const before = service.getSnapshot();
    render("description", false);
    expect(service.getSnapshot()).toBe(before);
  });

  it("emits the kernel prop dialect adapters must remap", () => {
    const { current } = api({ id: "email", readOnly: true });
    expect(current().getLabelProps()).toHaveProperty("htmlFor");
    expect(current().getLabelProps()).toHaveProperty("ref");
    expect(current().getControlProps()).toHaveProperty("readOnly", true);
    expect(current().getRootProps()).toHaveProperty("dir", "ltr");
  });
});
