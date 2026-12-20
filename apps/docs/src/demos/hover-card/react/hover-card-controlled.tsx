"use client";

import { useState } from "react";
import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-react";

export default function HoverCardControlled() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <HoverCard open={open} onOpenChange={setOpen}>
        <HoverCardTrigger
          href="https://example.com/mira"
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium underline underline-offset-4"
        >
          @mira
        </HoverCardTrigger>
        <HoverCardContent>
          <p>Mira Chen designs accessible interfaces in Lisbon.</p>
        </HoverCardContent>
      </HoverCard>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Show card
      </Button>
      <p className="text-sm text-muted-foreground">The card is {open ? "open" : "closed"}.</p>
    </>
  );
}
