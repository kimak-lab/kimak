import { Spinner } from "@kimak/ui-react";

export default function SpinnerColor() {
  return (
    <>
      <Spinner className="text-primary" />
      <Spinner className="text-muted-foreground" />
      <Spinner className="text-destructive" />
    </>
  );
}
