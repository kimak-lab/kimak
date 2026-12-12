<script lang="ts">
  import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@kimak/ui-svelte";
  import RiCheckboxCircleLine from "svelte-remixicon/RiCheckboxCircleLine.svelte";
</script>

<Alert>
  <AlertIcon>
    <RiCheckboxCircleLine />
  </AlertIcon>
  <AlertTitle>Your account is verified</AlertTitle>
  <AlertDescription>You can now publish projects and invite people to your team.</AlertDescription>
</Alert>
