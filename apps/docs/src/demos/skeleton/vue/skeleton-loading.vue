<script setup lang="ts">
import { ref, watchEffect } from "vue";
import { Button, Skeleton } from "@kimak/ui-vue";

const loading = ref(true);

watchEffect((onCleanup) => {
  if (!loading.value) return;
  const timer = setTimeout(() => (loading.value = false), 2000);
  onCleanup(() => clearTimeout(timer));
});
</script>

<template>
  <section aria-label="Profile" :aria-busy="loading" class="grid w-56 gap-2 text-sm">
    <template v-if="loading">
      <span class="sr-only">Loading profile…</span>
      <Skeleton class="h-5 w-32" />
      <Skeleton class="h-5 w-48" />
    </template>
    <template v-else>
      <p class="font-medium">Ada Lovelace</p>
      <p class="text-muted-foreground">ada@example.com</p>
    </template>
  </section>
  <Button variant="outline" size="sm" :disabled="loading" @click="loading = true">Reload</Button>
</template>
