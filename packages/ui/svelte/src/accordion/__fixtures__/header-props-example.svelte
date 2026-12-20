<script lang="ts">
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../index.js";
</script>

<Accordion>
  <AccordionItem value="a">
    <AccordionTrigger headerProps={{ as: "h2", class: "header" }}>A</AccordionTrigger>
    <AccordionContent>Panel</AccordionContent>
  </AccordionItem>
</Accordion>
