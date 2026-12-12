import { Kbd, KbdGroup } from "@kimak/ui-react";

export default function KbdSymbols() {
  return (
    <KbdGroup>
      <Kbd>
        <span aria-hidden="true">⌘</span>
        <span className="sr-only">Command</span>
      </Kbd>
      <Kbd>
        <span aria-hidden="true">⇧</span>
        <span className="sr-only">Shift</span>
      </Kbd>
      <Kbd>P</Kbd>
    </KbdGroup>
  );
}
