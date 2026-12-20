"use client";

import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-react";

const toaster = createToaster();
const toast = createToastFunction(toaster);

export default function ToastDuration() {
  return (
    <>
      <Button
        variant="outline"
        onClick={() => toast({ title: "Gone in 2 seconds", duration: 2000 })}
      >
        Short
      </Button>
      <Button
        variant="outline"
        onClick={() => toast({ title: "Stays for 10 seconds", duration: 10000 })}
      >
        Long
      </Button>
      <Button
        variant="outline"
        onClick={() => toast({ title: "Stays until you close it", duration: Infinity })}
      >
        Until dismissed
      </Button>
      <Toaster toaster={toaster} />
    </>
  );
}
