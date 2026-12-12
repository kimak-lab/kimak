"use client";

import { useMemo } from "react";
import { composeRefs, mergeProps, type Dict, type PossibleRef } from "@kimak/core";

/**
 * Combines up to three refs into one, and keeps the result's identity while every input keeps
 * its own.
 *
 * React detaches and re-attaches a ref whose identity changes, so a ref composed anew on every
 * render calls each input with `null` and then the node again on every render. With a single
 * ref the input itself is returned.
 *
 * @example
 * ```tsx
 * const ref = useComposedRefs(service.ref("content"), props.ref);
 * ```
 */
export function useComposedRefs<T>(
  first: PossibleRef<T>,
  second: PossibleRef<T>,
  third?: PossibleRef<T>,
): PossibleRef<T> {
  return useMemo(() => {
    const present = [first, second, third].filter((ref) => ref != null);
    return present.length <= 1 ? present[0] : composeRefs(...present);
  }, [first, second, third]);
}

function refOf(bag: object | undefined): PossibleRef<unknown> {
  return (bag as Dict | undefined)?.ref as PossibleRef<unknown>;
}

/**
 * Merges a part's props from `connect()`, the consumer's props, and optionally props the
 * adapter adds (such as a presence `ref`) with core's `mergeProps`. The consumer's props are
 * merged last, so they win; handlers from all three run and refs are composed. The merged `ref`
 * keeps its identity across renders while the merged refs keep theirs.
 *
 * Every part merges through it, so the stable `service.ref(...)` callbacks from `connect()`
 * stay stable once a consumer `ref` or a presence `ref` is merged in.
 *
 * @example
 * ```tsx
 * const contentProps = useMergedProps(api.getContentProps(), props, { ref: presence.ref });
 * ```
 */
export function useMergedProps(
  partProps: object,
  consumerProps: object | undefined,
  adapterProps?: object,
): Dict {
  const ref = useComposedRefs(refOf(partProps), refOf(consumerProps), refOf(adapterProps));
  const merged = mergeProps(partProps, adapterProps, consumerProps);
  if (ref != null) merged.ref = ref;
  return merged;
}
