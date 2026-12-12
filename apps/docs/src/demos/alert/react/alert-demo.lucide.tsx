import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@kimak/ui-react";
import { CircleCheck } from "lucide-react";

export default function AlertDemo() {
  return (
    <Alert>
      <AlertIcon>
        <CircleCheck />
      </AlertIcon>
      <AlertTitle>Your account is verified</AlertTitle>
      <AlertDescription>
        You can now publish projects and invite people to your team.
      </AlertDescription>
    </Alert>
  );
}
