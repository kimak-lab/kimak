import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kimak/ui-react";

export default function TabsDisabled() {
  return (
    <Tabs defaultValue="plan" className="w-full max-w-sm">
      <TabsList aria-label="Billing">
        <TabsTrigger value="plan">Plan</TabsTrigger>
        <TabsTrigger value="invoices" disabled>
          Invoices
        </TabsTrigger>
        <TabsTrigger value="usage">Usage</TabsTrigger>
      </TabsList>
      <TabsContent value="plan">You are on the Free plan.</TabsContent>
      <TabsContent value="invoices">Download your invoices.</TabsContent>
      <TabsContent value="usage">You used 12 of 100 requests.</TabsContent>
    </Tabs>
  );
}
