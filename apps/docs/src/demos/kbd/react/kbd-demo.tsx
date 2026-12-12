import { Kbd, KbdGroup } from "@kimak/ui-react";

export default function KbdDemo() {
  return (
    <>
      <Kbd>Esc</Kbd>
      <KbdGroup>
        <Kbd>Ctrl</Kbd>+<Kbd>K</Kbd>
      </KbdGroup>
      <KbdGroup>
        <Kbd>Ctrl</Kbd>+<Kbd>Shift</Kbd>+<Kbd>P</Kbd>
      </KbdGroup>
    </>
  );
}
