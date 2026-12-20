"use client";

import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-react";

const toaster = createToaster();
const toast = createToastFunction(toaster);

function show() {
  toast({ id: "draft", title: "Draft saved", duration: Infinity });
  toast({ title: "Reminder set", duration: Infinity });
}

export default function ToastDismiss() {
  return (
    <>
      <Button variant="outline" onClick={show}>
        Show toasts
      </Button>
      <Button variant="outline" onClick={() => toast.dismiss("draft")}>
        Dismiss the draft toast
      </Button>
      <Button variant="outline" onClick={() => toast.dismiss()}>
        Dismiss all
      </Button>
      <Toaster toaster={toaster} />
    </>
  );
}
