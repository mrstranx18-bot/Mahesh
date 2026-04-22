"use client";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardContent } from "@/components/ui/card";

export default function Page() {
  return (
    <div>
      <TopBar title="Analytics" />
      <div className="p-6">
        <Card><CardContent className="p-8 text-center text-muted-foreground">Coming soon — analytics management</CardContent></Card>
      </div>
    </div>
  );
}
