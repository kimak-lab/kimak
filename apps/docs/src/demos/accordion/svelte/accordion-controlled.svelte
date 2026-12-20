<script lang="ts">
  import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
    Button,
  } from "@kimak/ui-svelte";

  const sections = ["profile", "security", "notifications"];
  let value = $state<string[]>([]);
</script>

<Accordion multiple bind:value class="w-full max-w-md">
  <AccordionItem value="profile">
    <AccordionTrigger>Profile</AccordionTrigger>
    <AccordionContent>Change your name and your photo.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="security">
    <AccordionTrigger>Security</AccordionTrigger>
    <AccordionContent>Choose a password and set up two-step sign in.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="notifications">
    <AccordionTrigger>Notifications</AccordionTrigger>
    <AccordionContent>Pick the emails you want to receive.</AccordionContent>
  </AccordionItem>
</Accordion>
<Button variant="outline" size="sm" onclick={() => (value = sections)}>Open all</Button>
<Button variant="outline" size="sm" onclick={() => (value = [])}>Close all</Button>
<p class="text-sm text-muted-foreground">
  Open sections: {value.length > 0 ? value.join(", ") : "none"}.
</p>
