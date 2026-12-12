import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@kimak/ui-react";
import { IconCircleCheck } from "@tabler/icons-react";

export default function AlertDemo() {
  return (
    <Alert>
      <AlertIcon>
        <IconCircleCheck />
      </AlertIcon>
      <AlertTitle>Your account is verified</AlertTitle>
      <AlertDescription>
        You can now publish projects and invite people to your team.
      </AlertDescription>
    </Alert>
  );
}
