import { expect } from "vitest";
import type { ComponentSpec, PartContract } from "../types.js";

/** The slice of an anatomy that `assertSpecIntegrity` reads. */
export interface AnatomyParts<TParts extends string> {
  name: string;
  parts: readonly TParts[];
}

/**
 * Asserts that a component spec is internally consistent and matches its anatomy.
 *
 * - The spec's part keys equal the anatomy's parts, in order, and each part's `slot` equals its
 *   key.
 * - A part that lists `data-state` in `dataAttrs` declares its `dataStates`.
 * - Every keyboard binding, look entry, and presence part names a real part.
 * - Every look entry's `default`, when set, is one of its `values`.
 *
 * Test-only: lives in `src/testing/`, which the build excludes and the package root does not
 * export.
 *
 * @example
 * ```ts
 * it("is consistent with its anatomy", () => {
 *   assertSpecIntegrity(popoverSpec, popoverAnatomy);
 * });
 * ```
 */
export function assertSpecIntegrity<TParts extends string>(
  spec: ComponentSpec<TParts, string, string>,
  anatomy: AnatomyParts<TParts>,
): void {
  const partNames = [...anatomy.parts] as string[];

  expect(spec.name, "spec name equals the anatomy name").toBe(anatomy.name);
  expect(Object.keys(spec.parts), "spec parts equal the anatomy parts").toEqual(partNames);

  for (const name of anatomy.parts) {
    const part: PartContract = spec.parts[name];
    expect(part.slot, `part "${name}" slot`).toBe(name);
    if (part.dataAttrs.includes("data-state")) {
      expect(
        part.dataStates?.length ?? 0,
        `part "${name}" lists its data-state values`,
      ).toBeGreaterThan(0);
    }
  }

  for (const binding of spec.keyboard) {
    expect(partNames, `keyboard binding "${binding.key}" slot`).toContain(binding.slot);
  }

  for (const [prop, entry] of Object.entries(spec.look ?? {})) {
    expect(partNames, `look "${prop}" slot`).toContain(entry.slot);
    if (entry.default !== undefined) {
      expect(entry.values, `look "${prop}" default`).toContain(entry.default);
    }
  }

  for (const name of spec.presence?.parts ?? []) {
    expect(partNames, `presence part "${name}"`).toContain(name);
  }
}
