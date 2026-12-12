<script lang="ts">
  import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../../field/index.js";
  import type { FieldRootProps } from "../../field/types.js";
  import { SwitchRoot, SwitchThumb } from "../index.js";
  import type { SwitchRootProps } from "../types.js";

  let {
    switchProps = {},
    ...fieldProps
  }: Omit<FieldRootProps, "children"> & { switchProps?: Omit<SwitchRootProps, "children"> } =
    $props();
</script>

<form aria-label="Settings">
  <FieldRoot {...fieldProps}>
    <SwitchRoot name="wifi" {...switchProps}>
      <SwitchThumb />
    </SwitchRoot>
    <FieldLabel>Wi-Fi</FieldLabel>
    <FieldDescription>Connect to known networks.</FieldDescription>
    <FieldError>Wi-Fi must stay on.</FieldError>
  </FieldRoot>
</form>
