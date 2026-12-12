import { Spinner } from "@kimak/ui-react";

export default function SpinnerSizes() {
  return (
    <>
      <Spinner className="size-3" />
      <Spinner />
      <Spinner className="size-6" />
      <Spinner className="size-8" />
    </>
  );
}
