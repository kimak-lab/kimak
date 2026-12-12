<script setup lang="ts">
import { Button, Card, CardContent, CardFooter, CardHeader, CardTitle } from "@kimak/ui-vue";
</script>

<template>
  <Card size="sm" class="w-full max-w-xs">
    <CardHeader>
      <CardTitle as="h4">Storage</CardTitle>
    </CardHeader>
    <CardContent class="text-sm text-muted-foreground">
      You have used 7.2 GB of your 10 GB plan.
    </CardContent>
    <CardFooter>
      <Button variant="outline" size="sm">Upgrade</Button>
    </CardFooter>
  </Card>
</template>
