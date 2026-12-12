import { Button, Card, CardContent, CardFooter, CardHeader, CardTitle } from "@kimak/ui-react";

export default function CardSize() {
  return (
    <Card size="sm" className="w-full max-w-xs">
      <CardHeader>
        <CardTitle render={<h4 />}>Storage</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        You have used 7.2 GB of your 10 GB plan.
      </CardContent>
      <CardFooter>
        <Button variant="outline" size="sm">
          Upgrade
        </Button>
      </CardFooter>
    </Card>
  );
}
