import { HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-react";

export default function HoverCardDelay() {
  return (
    <>
      <HoverCard openDelay={100} closeDelay={100}>
        <HoverCardTrigger
          href="https://example.com/quick"
          target="_blank"
          rel="noreferrer"
          className="text-sm underline underline-offset-4"
        >
          Quick
        </HoverCardTrigger>
        <HoverCardContent>
          <p>Opens after 100 ms and closes 100 ms after you leave.</p>
        </HoverCardContent>
      </HoverCard>
      <HoverCard openDelay={1000} closeDelay={800}>
        <HoverCardTrigger
          href="https://example.com/slow"
          target="_blank"
          rel="noreferrer"
          className="text-sm underline underline-offset-4"
        >
          Slow
        </HoverCardTrigger>
        <HoverCardContent>
          <p>Opens after 1 s and closes 800 ms after you leave.</p>
        </HoverCardContent>
      </HoverCard>
    </>
  );
}
