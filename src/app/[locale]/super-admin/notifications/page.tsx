"use client";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardContent } from "@/components/ui/card";

export default function Page() {
  return (
    <div>
      <TopBar title="Notifications" />
      <div className="p-6">
        <Card><CardContent className="p-8 text-center text-muted-foreground">Coming soon — notifications management</CardContent></Card>
      </div>
    </div>
  );
}
