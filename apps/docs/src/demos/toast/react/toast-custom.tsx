"use client";

import {
  Button,
  createToaster,
  createToastFunction,
  ToastClose,
  ToastDescription,
  ToastRoot,
  ToastTitle,
  Toaster,
} from "@kimak/ui-react";

const toaster = createToaster();
const toast = createToastFunction(toaster);

export default function ToastCustom() {
  return (
    <>
      <Button
        variant="outline"
        onClick={() =>
          toast({
            title: "Ada Lovelace",
            description: "Sent you a message",
            meta: { initials: "AL" },
          })
        }
      >
        New message
      </Button>
      <Toaster toaster={toaster}>
        {(item) => (
          <ToastRoot>
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium"
              >
                {String(item.meta?.initials)}
              </span>
              <div>
                <ToastTitle />
                <ToastDescription />
              </div>
            </div>
            <ToastClose />
          </ToastRoot>
        )}
      </Toaster>
    </>
  );
}
