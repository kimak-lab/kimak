import {
  createIds,
  createService,
  dataIf,
  type FieldControlMachineProps,
  type Service,
} from "@kimak/core";

/** The machine props of the test-only control: what a control must accept to join a field. */
export type FakeMachineProps = FieldControlMachineProps<"root">;

/** The test-only control's service. It holds no state. */
export type FakeService = Service<object, FakeMachineProps, { type: "NOOP" }>;

/** The machine prop keys of the test-only control, split from its host attributes. */
export const FAKE_MACHINE_KEYS = [
  "id",
  "ids",
  "disabled",
  "invalid",
  "required",
  "readOnly",
] as const;

/** Creates the test-only control's machine. */
export function createFakeMachine(props: FakeMachineProps): FakeService {
  return createService({ props, context: () => ({}), on: (context) => context });
}

/** What the control's own `connect()` would emit: its ARIA and state from its machine props. */
export function getFakeRootProps(service: FakeService) {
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
