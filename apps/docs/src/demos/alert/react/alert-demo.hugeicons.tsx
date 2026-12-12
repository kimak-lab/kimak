import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@kimak/ui-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";

export default function AlertDemo() {
  return (
    <Alert>
      <AlertIcon>
        <HugeiconsIcon icon={CheckmarkCircle02Icon} />
      </AlertIcon>
      <AlertTitle>Your account is verified</AlertTitle>
      <AlertDescription>
        You can now publish projects and invite people to your team.
      </AlertDescription>
    </Alert>
  );
}
