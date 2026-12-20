"use client";

import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-react";

const toaster = createToaster();
const toast = createToastFunction(toaster);

export default function ToastAction() {
  return (
    <>
      <Button
        variant="outline"
        onClick={() =>
          toast({
            title: "Message archived",
            action: { label: "Undo", onClick: () => toast("Message restored") },
          })
        }
      >
        Archive message
      </Button>
      <Toaster toaster={toaster} />
    </>
  );
}
