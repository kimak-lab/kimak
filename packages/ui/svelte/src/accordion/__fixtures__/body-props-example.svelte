<script lang="ts">
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../index.js";
</script>

<Accordion defaultValue={["a"]}>
  <AccordionItem value="a">
    <AccordionTrigger>A</AccordionTrigger>
    <AccordionContent bodyProps={{ class: "body", id: "body" }}>Panel</AccordionContent>
  </AccordionItem>
</Accordion>
