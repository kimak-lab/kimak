"use client";

import { useState } from "react";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@kimak/ui-react";

export default function TabsControlled() {
  const [value, setValue] = useState("account");

  return (
    <>
      <Tabs value={value} onValueChange={setValue} className="w-full max-w-sm">
        <TabsList aria-label="Settings">
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
        </TabsList>
        <TabsContent value="account">Change your name and your email address.</TabsContent>
        <TabsContent value="password">Choose a new password.</TabsContent>
        <TabsContent value="team">Invite people to your team.</TabsContent>
      </Tabs>
      <Button variant="outline" size="sm" onClick={() => setValue("team")}>
        Go to Team
      </Button>
      <p className="text-sm text-muted-foreground">Selected tab: {value}.</p>
    </>
  );
}
