<script setup lang="ts">
import { NativeSelect } from "@kimak/ui-vue";
</script>

<template>
  <NativeSelect aria-label="Role" aria-invalid="true">
    <option value="">Select a role</option>
    <option value="admin">Admin</option>
    <option value="member">Member</option>
  </NativeSelect>
</template>
