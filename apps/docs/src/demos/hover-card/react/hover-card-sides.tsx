import { HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-react";

const sides = ["top", "right", "bottom", "left"] as const;

export default function HoverCardSides() {
  return sides.map((side) => (
    <HoverCard key={side} side={side}>
      <HoverCardTrigger
        href={`https://example.com/${side}`}
        target="_blank"
        rel="noreferrer"
        className="text-sm underline underline-offset-4"
      >
        {side}
      </HoverCardTrigger>
      <HoverCardContent>
        <p>Placed on the {side}.</p>
      </HoverCardContent>
    </HoverCard>
  ));
}
