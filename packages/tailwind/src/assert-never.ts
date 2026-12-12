/**
 * Fails typecheck when a `switch` over a look value list misses a case, and throws if one slips
 * through at runtime. Call it from the `default` branch with the narrowed value.
 *
 * @param value - The value no case handled; `never` when the switch is exhaustive.
 * @param what - What the value is, for the error message (for example `"button size"`).
 */
export function assertNever(value: never, what: string): never {
  throw new Error(`[kimak] Unhandled ${what}: ${String(value)}`);
}
