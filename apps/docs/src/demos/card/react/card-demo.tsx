import { useId } from "react";
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from "@kimak/ui-react";

export default function CardDemo() {
  const id = useId();
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle render={<h4 />}>Log in to your account</CardTitle>
        <CardDescription>Enter your email below to log in.</CardDescription>
        <CardAction>
          <Button variant="link" render={<a href="#sign-up" />}>
            Sign up
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <form id={`${id}-form`} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor={`${id}-email`}>Email</Label>
            <Input id={`${id}-email`} type="email" autoComplete="email" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${id}-password`}>Password</Label>
            <Input id={`${id}-password`} type="password" autoComplete="current-password" required />
          </div>
        </form>
      </CardContent>
      <CardFooter>
        <Button type="submit" form={`${id}-form`} className="w-full">
          Log in
        </Button>
      </CardFooter>
    </Card>
  );
}
