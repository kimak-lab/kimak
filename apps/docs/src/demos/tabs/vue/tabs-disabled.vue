<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kimak/ui-vue";
</script>

<template>
  <Tabs default-value="plan" class="w-full max-w-sm">
    <TabsList aria-label="Billing">
      <TabsTrigger value="plan">Plan</TabsTrigger>
      <TabsTrigger value="invoices" disabled>Invoices</TabsTrigger>
      <TabsTrigger value="usage">Usage</TabsTrigger>
    </TabsList>
    <TabsContent value="plan">You are on the Free plan.</TabsContent>
    <TabsContent value="invoices">Download your invoices.</TabsContent>
    <TabsContent value="usage">You used 12 of 100 requests.</TabsContent>
  </Tabs>
</template>
