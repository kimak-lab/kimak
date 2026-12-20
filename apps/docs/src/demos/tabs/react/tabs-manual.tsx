import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kimak/ui-react";

export default function TabsManual() {
  return (
    <Tabs defaultValue="overview" activationMode="manual" className="w-full max-w-sm">
      <TabsList aria-label="Analytics">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="reports">Reports</TabsTrigger>
        <TabsTrigger value="exports">Exports</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">A summary of the last 30 days.</TabsContent>
      <TabsContent value="reports">Reports load a large table when they are shown.</TabsContent>
      <TabsContent value="exports">Exports list the files you can download.</TabsContent>
    </Tabs>
  );
}
