"use client";

import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-react";

const toaster = createToaster({ placement: "top" });
const toast = createToastFunction(toaster);

export default function ToastPlacement() {
  return (
    <>
      <Button variant="outline" onClick={() => toast.info("Placed at the top")}>
        Show toast
      </Button>
      <Toaster toaster={toaster} />
    </>
  );
}
