<script lang="ts">
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kimak/ui-svelte";

  let value = $state(["overview"]);

  function setValue(next: string[]) {
    if (next.length > 0) value = next;
  }
</script>

<Accordion bind:value={() => value, setValue} class="w-full max-w-md">
  <AccordionItem value="overview">
    <AccordionTrigger>Overview</AccordionTrigger>
    <AccordionContent>A summary of your project and its latest activity.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="members">
    <AccordionTrigger>Members</AccordionTrigger>
    <AccordionContent>The people who can open and change this project.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="billing">
    <AccordionTrigger>Billing</AccordionTrigger>
    <AccordionContent>Your plan, your invoices, and your payment method.</AccordionContent>
  </AccordionItem>
</Accordion>
