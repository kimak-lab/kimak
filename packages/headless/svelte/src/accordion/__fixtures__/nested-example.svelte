<!-- An accordion inside the content of another one. -->
<script lang="ts">
  import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";
</script>

<AccordionRoot>
  <AccordionItem value="outer">
    <AccordionHeader><AccordionTrigger>Outer</AccordionTrigger></AccordionHeader>
    <AccordionContent>
      <AccordionRoot>
        <AccordionItem value="inner">
          <AccordionHeader><AccordionTrigger>Inner</AccordionTrigger></AccordionHeader>
          <AccordionContent>Inner panel</AccordionContent>
        </AccordionItem>
      </AccordionRoot>
    </AccordionContent>
  </AccordionItem>
</AccordionRoot>
