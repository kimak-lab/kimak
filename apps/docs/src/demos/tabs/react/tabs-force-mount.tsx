import {
  Field,
  FieldLabel,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@kimak/ui-react";

export default function TabsForceMount() {
  return (
    <Tabs defaultValue="message" className="w-full max-w-sm">
      <TabsList aria-label="Compose">
        <TabsTrigger value="message">Message</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="message" forceMount>
        <Field>
          <FieldLabel>Subject</FieldLabel>
          <Input placeholder="Type, switch tabs, come back" />
        </Field>
      </TabsContent>
      <TabsContent value="settings">Choose who can reply to this message.</TabsContent>
    </Tabs>
  );
}
