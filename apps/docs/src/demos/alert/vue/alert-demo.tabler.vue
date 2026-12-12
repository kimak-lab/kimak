<script setup lang="ts">
import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@kimak/ui-vue";
import { IconCircleCheck } from "@tabler/icons-vue";
</script>

<template>
  <Alert>
    <AlertIcon>
      <IconCircleCheck />
    </AlertIcon>
    <AlertTitle>Your account is verified</AlertTitle>
    <AlertDescription
      >You can now publish projects and invite people to your team.</AlertDescription
    >
  </Alert>
</template>
