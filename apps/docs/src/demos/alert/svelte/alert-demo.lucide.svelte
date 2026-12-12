<script lang="ts">
  import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@kimak/ui-svelte";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
</script>

<Alert>
  <AlertIcon>
    <CircleCheck />
  </AlertIcon>
  <AlertTitle>Your account is verified</AlertTitle>
  <AlertDescription>You can now publish projects and invite people to your team.</AlertDescription>
</Alert>
