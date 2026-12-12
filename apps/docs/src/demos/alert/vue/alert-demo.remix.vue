<script setup lang="ts">
import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@kimak/ui-vue";
import { RiCheckboxCircleLine } from "@remixicon/vue";
</script>

<template>
  <Alert>
    <AlertIcon>
      <RiCheckboxCircleLine />
    </AlertIcon>
    <AlertTitle>Your account is verified</AlertTitle>
    <AlertDescription
      >You can now publish projects and invite people to your team.</AlertDescription
    >
  </Alert>
</template>
