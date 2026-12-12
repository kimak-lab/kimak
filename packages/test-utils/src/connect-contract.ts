import type { ComponentSpec, PartContract } from "@kimak/spec";
import { expect } from "vitest";

/** The slice of a spec that `expectConnectContract` reads. */
export type ConnectContractSpec = Pick<ComponentSpec, "parts">;

/** The slots of the parts `connect()` emits: every part not owned by the adapter. */
export type MachineSlot<TSpec extends ConnectContractSpec> = {
  [K in keyof TSpec["parts"]]: TSpec["parts"][K] extends { owner: "adapter" } ? never : K;
}[keyof TSpec["parts"]];

/** The props `connect()` returned, one entry per machine-owned part. */
export type PropsBySlot<TSpec extends ConnectContractSpec> = Record<MachineSlot<TSpec>, object>;

/**
 * Asserts that the props `connect()` returned for every machine-owned part match the spec:
 *
 * - the `data-*` keys are exactly `data-scope`, `data-slot`, and the part's `dataAttrs`;
 * - `role` equals the part's `role` when the part declares one;
 * - every key in the part's `ariaAttrs` is present (its value may be `undefined`).
 *
 * Call it with props from a state where every conditional attribute is emitted (for example
 * open, disabled, and loading at once).
 *
 * @example
 * ```ts
 * expectConnectContract(buttonSpec, {
 *   root: api.getRootProps(),
 *   indicator: api.getIndicatorProps(),
 * });
 * ```
 */
export function expectConnectContract<TSpec extends ConnectContractSpec>(
  spec: TSpec,
  propsBySlot: PropsBySlot<TSpec>,
): void {
  const parts = Object.entries(spec.parts as Record<string, PartContract>).filter(
    ([, part]) => part.owner !== "adapter",
  );

  for (const [slot, part] of parts) {
    const props = (propsBySlot as Record<string, Record<string, unknown> | undefined>)[slot];
    expect(props, `props for part "${slot}"`).toBeDefined();
    if (!props) continue;

    const dataKeys = Object.keys(props)
      .filter((key) => key.startsWith("data-"))
      .sort();
    expect(dataKeys, `data-* keys of part "${slot}"`).toEqual(
      ["data-scope", "data-slot", ...part.dataAttrs].sort(),
    );
    if (part.role) {
      expect(props.role, `role of part "${slot}"`).toBe(part.role);
    }
    for (const attr of part.ariaAttrs ?? []) {
      expect(props, `aria of part "${slot}"`).toHaveProperty(attr);
    }
  }
}
