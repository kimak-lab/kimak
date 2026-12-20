import {
  Field,
  FieldLabel,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@kimak/ui-react";

export default function TabsDemo() {
  return (
    <Tabs defaultValue="account" className="w-full max-w-sm">
      <TabsList aria-label="Settings">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="team">Team</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input defaultValue="Ada Lovelace" autoComplete="name" />
        </Field>
      </TabsContent>
      <TabsContent value="password">
        <Field>
          <FieldLabel>New password</FieldLabel>
          <Input type="password" autoComplete="new-password" />
        </Field>
      </TabsContent>
      <TabsContent value="team">
        <p className="text-sm text-muted-foreground">
          Invite people and choose what each of them can change.
        </p>
      </TabsContent>
    </Tabs>
  );
}
