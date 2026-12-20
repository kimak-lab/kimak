"use client";

import { Button, createToaster, createToastFunction, Toaster } from "@kimak/ui-react";

const toaster = createToaster();
const toast = createToastFunction(toaster);

function upload() {
  const id = toast.loading("Uploading… 0%", { description: "report.pdf" });
  let progress = 0;
  const timer = setInterval(() => {
    progress += 25;
    if (progress < 100) {
      toast.update(id, { title: `Uploading… ${progress}%` });
      return;
    }
    clearInterval(timer);
    toast.update(id, { type: "success", title: "Upload complete" });
  }, 700);
}

export default function ToastUpdate() {
  return (
    <>
      <Button variant="outline" onClick={upload}>
        Upload file
      </Button>
      <Toaster toaster={toaster} />
    </>
  );
}
