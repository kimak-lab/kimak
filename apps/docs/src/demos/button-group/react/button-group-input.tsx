import { useId } from "react";
import { Button, ButtonGroup, ButtonGroupText } from "@kimak/ui-react";

export default function ButtonGroupInput() {
  const id = useId();
  return (
    <ButtonGroup>
      <ButtonGroupText render={<label htmlFor={id} />}>https://</ButtonGroupText>
      <input
        id={id}
        placeholder="example.com"
        className="h-9 border-y border-e border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
      <Button variant="outline">Go</Button>
    </ButtonGroup>
  );
}
