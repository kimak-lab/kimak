<script setup lang="ts">
import { Alert, AlertDescription, AlertTitle } from "@kimak/ui-vue";
</script>

<template>
  <Alert variant="destructive">
    <AlertTitle>Your session has expired</AlertTitle>
    <AlertDescription>
      Log in again to keep working. Unsaved changes are kept for 24 hours.
    </AlertDescription>
  </Alert>
</template>
