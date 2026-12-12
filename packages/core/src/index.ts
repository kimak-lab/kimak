export { composeRefs, mergeProps, type PossibleRef } from "./merge-props.js";
export { omitNativeButtonAttrs } from "./omit-native-button-attrs.js";
export { shallowEqual } from "./shallow-equal.js";
export { splitProps } from "./split-props.js";
export { machinePropKeys, type MachinePropKey, type MachinePropSource } from "./machine-props.js";
export { createService, type MachineOptions, type Service, type Snapshot } from "./machine.js";
export {
  createNormalizer,
  identityPropTypes,
  propTypeKeys,
  type DictPropTypes,
  type NormalizeFn,
  type NormalizeProps,
  type PropTypeKey,
  type PropTypes,
} from "./normalize.js";
export { dataIf, type CommonProps, type Dict, type Direction } from "./types.js";
export * from "./platform/index.js";
export * from "./components.js";
