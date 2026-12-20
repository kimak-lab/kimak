import { HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-react";

export default function HoverCardArrow() {
  return (
    <HoverCard>
      <HoverCardTrigger
        href="https://example.com/mira"
        target="_blank"
        rel="noreferrer"
        className="text-sm font-medium underline underline-offset-4"
      >
        @mira
      </HoverCardTrigger>
      <HoverCardContent showArrow>
        <p>Mira Chen designs accessible interfaces in Lisbon.</p>
      </HoverCardContent>
    </HoverCard>
  );
}
