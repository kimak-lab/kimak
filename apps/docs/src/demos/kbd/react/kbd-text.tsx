import { Kbd, KbdGroup } from "@kimak/ui-react";

export default function KbdText() {
  return (
    <p className="text-sm text-muted-foreground">
      Press{" "}
      <KbdGroup>
        <Kbd>Ctrl</Kbd>+<Kbd>K</Kbd>
      </KbdGroup>{" "}
      to search, then <Kbd>Enter</Kbd> to open the result.
    </p>
  );
}
