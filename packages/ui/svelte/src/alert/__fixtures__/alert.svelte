<script lang="ts">
  import {
    Alert,
    AlertDescription,
    AlertIcon,
    AlertTitle,
    type AlertPartProps,
    type AlertProps,
  } from "../index.js";

  let {
    titleProps = {},
    ...props
  }: Omit<AlertProps, "children"> & { titleProps?: Omit<AlertPartProps, "children"> } = $props();
</script>

<Alert data-testid="root" {...props}>
  <AlertIcon data-testid="icon"><svg></svg></AlertIcon>
  <AlertTitle data-testid="title" {...titleProps}>Heads up</AlertTitle>
  <AlertDescription data-testid="description">You can add people later.</AlertDescription>
</Alert>
