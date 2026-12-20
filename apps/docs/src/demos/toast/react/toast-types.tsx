"use client";

import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-react";

const toaster = createToaster();
const toast = createToastFunction(toaster);

export default function ToastTypes() {
  return (
    <>
      <Button variant="outline" onClick={() => toast("Event created")}>
        Default
      </Button>
      <Button variant="outline" onClick={() => toast.success("Changes saved")}>
        Success
      </Button>
      <Button variant="outline" onClick={() => toast.error("Could not save the changes")}>
        Error
      </Button>
      <Button variant="outline" onClick={() => toast.warning("Storage is almost full")}>
        Warning
      </Button>
      <Button variant="outline" onClick={() => toast.info("A new version is available")}>
        Info
      </Button>
      <Button variant="outline" onClick={() => toast.loading("Syncing…", { duration: 4000 })}>
        Loading
      </Button>
      <Toaster toaster={toaster} />
    </>
  );
}
