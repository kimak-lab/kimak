import { HoverCard, HoverCardContent, HoverCardTrigger } from "@kimak/ui-react";

export default function HoverCardLinkPreview() {
  return (
    <p className="max-w-md text-sm leading-6">
      Keyboard users need to see where they are on the page, so every control needs a visible focus
      indicator. WCAG calls this rule{" "}
      <HoverCard>
        <HoverCardTrigger
          href="https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4"
        >
          Focus Visible
        </HoverCardTrigger>
        <HoverCardContent>
          <p className="font-medium">Focus Visible (2.4.7)</p>
          <p className="mt-1 text-muted-foreground">
            Any interface that a keyboard can operate has a mode where the focus indicator is
            visible.
          </p>
          <a
            href="https://www.w3.org/TR/WCAG22/"
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block underline underline-offset-4"
          >
            Browse all WCAG 2.2 criteria
          </a>
        </HoverCardContent>
      </HoverCard>
      .
    </p>
  );
}
