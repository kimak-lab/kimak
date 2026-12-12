<script setup lang="ts">
import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@kimak/ui-vue";
import { CircleCheck } from "@lucide/vue";
</script>

<template>
  <Alert>
    <AlertIcon>
      <CircleCheck />
    </AlertIcon>
    <AlertTitle>Your account is verified</AlertTitle>
    <AlertDescription
      >You can now publish projects and invite people to your team.</AlertDescription
    >
  </Alert>
</template>
