"use client";

import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-react";

const toaster = createToaster({ max: 3 });
const toast = createToastFunction(toaster);

function showMany() {
  for (let index = 1; index <= 6; index += 1) {
    toast({ title: `Message ${index}`, duration: 3000 });
  }
}

export default function ToastQueue() {
  return (
    <>
      <Button variant="outline" onClick={showMany}>
        Show six toasts
      </Button>
      <Toaster toaster={toaster} />
    </>
  );
}
