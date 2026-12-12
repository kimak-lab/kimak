<script setup lang="ts">
import { useId } from "vue";
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from "@kimak/ui-vue";

const id = useId();
</script>

<template>
  <Card class="w-full max-w-sm">
    <CardHeader>
      <CardTitle as="h4">Log in to your account</CardTitle>
      <CardDescription>Enter your email below to log in.</CardDescription>
      <CardAction>
        <Button variant="link" as="a" href="#sign-up">Sign up</Button>
      </CardAction>
    </CardHeader>
    <CardContent>
      <form :id="`${id}-form`" class="grid gap-4">
        <div class="grid gap-2">
          <Label :for="`${id}-email`">Email</Label>
          <Input :id="`${id}-email`" type="email" autocomplete="email" required />
        </div>
        <div class="grid gap-2">
          <Label :for="`${id}-password`">Password</Label>
          <Input :id="`${id}-password`" type="password" autocomplete="current-password" required />
        </div>
      </form>
    </CardContent>
    <CardFooter>
      <Button type="submit" :form="`${id}-form`" class="w-full">Log in</Button>
    </CardFooter>
  </Card>
</template>
