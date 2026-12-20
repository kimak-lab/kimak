<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kimak/ui-vue";
</script>

<template>
  <Tabs default-value="general" orientation="vertical" class="w-full max-w-md">
    <TabsList aria-label="Settings">
      <TabsTrigger value="general">General</TabsTrigger>
      <TabsTrigger value="notifications">Notifications</TabsTrigger>
      <TabsTrigger value="security">Security</TabsTrigger>
    </TabsList>
    <TabsContent value="general">Set your language and your time zone.</TabsContent>
    <TabsContent value="notifications">Choose which emails you receive.</TabsContent>
    <TabsContent value="security">Review where you are signed in.</TabsContent>
  </Tabs>
</template>
