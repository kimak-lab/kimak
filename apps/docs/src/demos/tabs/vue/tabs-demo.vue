<script setup lang="ts">
import { Field, FieldLabel, Input, Tabs, TabsContent, TabsList, TabsTrigger } from "@kimak/ui-vue";
</script>

<template>
  <Tabs default-value="account" class="w-full max-w-sm">
    <TabsList aria-label="Settings">
      <TabsTrigger value="account">Account</TabsTrigger>
      <TabsTrigger value="password">Password</TabsTrigger>
      <TabsTrigger value="team">Team</TabsTrigger>
    </TabsList>
    <TabsContent value="account">
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input value="Ada Lovelace" autocomplete="name" />
      </Field>
    </TabsContent>
    <TabsContent value="password">
      <Field>
        <FieldLabel>New password</FieldLabel>
        <Input type="password" autocomplete="new-password" />
      </Field>
    </TabsContent>
    <TabsContent value="team">
      <p class="text-sm text-muted-foreground">
        Invite people and choose what each of them can change.
      </p>
    </TabsContent>
  </Tabs>
</template>
