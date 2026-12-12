<script lang="ts">
  import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@kimak/ui-svelte";
  import IconCircleCheck from "@tabler/icons-svelte/icons/circle-check";
</script>

<Alert>
  <AlertIcon>
    <IconCircleCheck />
  </AlertIcon>
  <AlertTitle>Your account is verified</AlertTitle>
  <AlertDescription>You can now publish projects and invite people to your team.</AlertDescription>
</Alert>
