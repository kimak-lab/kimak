<script lang="ts">
  import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@kimak/ui-svelte";
  import { HugeiconsIcon } from "@hugeicons/svelte";
  import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
</script>

<Alert>
  <AlertIcon>
    <HugeiconsIcon icon={CheckmarkCircle02Icon} />
  </AlertIcon>
  <AlertTitle>Your account is verified</AlertTitle>
  <AlertDescription>You can now publish projects and invite people to your team.</AlertDescription>
</Alert>
