<script lang="ts">
  import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@kimak/ui-svelte";
  import CheckCircleIcon from "phosphor-svelte/lib/CheckCircleIcon";
</script>

<Alert>
  <AlertIcon>
    <CheckCircleIcon />
  </AlertIcon>
  <AlertTitle>Your account is verified</AlertTitle>
  <AlertDescription>You can now publish projects and invite people to your team.</AlertDescription>
</Alert>
