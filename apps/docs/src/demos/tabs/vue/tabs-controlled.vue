<script setup lang="ts">
import { ref } from "vue";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@kimak/ui-vue";

const value = ref("account");
</script>

<template>
  <Tabs v-model:value="value" class="w-full max-w-sm">
    <TabsList aria-label="Settings">
      <TabsTrigger value="account">Account</TabsTrigger>
      <TabsTrigger value="password">Password</TabsTrigger>
      <TabsTrigger value="team">Team</TabsTrigger>
    </TabsList>
    <TabsContent value="account">Change your name and your email address.</TabsContent>
    <TabsContent value="password">Choose a new password.</TabsContent>
    <TabsContent value="team">Invite people to your team.</TabsContent>
  </Tabs>
  <Button variant="outline" size="sm" @click="value = 'team'">Go to Team</Button>
  <p class="text-sm text-muted-foreground">Selected tab: {{ value }}.</p>
</template>
