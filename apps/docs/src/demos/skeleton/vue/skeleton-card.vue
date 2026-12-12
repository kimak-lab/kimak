<script setup lang="ts">
import { Card, CardContent, CardHeader, Skeleton } from "@kimak/ui-vue";
</script>

<template>
  <Card aria-busy="true" class="w-80">
    <span class="sr-only">Loading post…</span>
    <CardHeader>
      <Skeleton class="h-4 w-2/3" />
      <Skeleton class="h-4 w-1/2" />
    </CardHeader>
    <CardContent>
      <Skeleton class="aspect-video w-full" />
    </CardContent>
  </Card>
</template>
