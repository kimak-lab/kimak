import { HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-react";

export default function HoverCardDemo() {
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
      <HoverCardContent>
        <div className="flex gap-3">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium"
          >
            MC
          </div>
          <div className="space-y-1">
            <p className="font-medium">Mira Chen</p>
            <p className="text-muted-foreground">Designs accessible interfaces in Lisbon.</p>
            <p className="text-xs text-muted-foreground">Joined March 2024</p>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
